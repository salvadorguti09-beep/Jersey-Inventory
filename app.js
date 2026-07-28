const DB_NAME = "jersey-vault";
const DB_VERSION = 1;
let db;
let cart = [];
let scanner = null;
let scanTarget = null;
let deferredInstallPrompt = null;

const $ = (id) => document.getElementById(id);
const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value || 0));
const uid = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.remove("hidden");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add("hidden"), 2200);
}

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("products")) {
        const products = database.createObjectStore("products", { keyPath: "id" });
        products.createIndex("barcode", "barcode", { unique: true });
      }
      if (!database.objectStoreNames.contains("sales")) {
        database.createObjectStore("sales", { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function store(name, mode = "readonly") {
  return db.transaction(name, mode).objectStore(name);
}

function getAll(name) {
  return new Promise((resolve, reject) => {
    const req = store(name).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function getByBarcode(barcode) {
  return new Promise((resolve, reject) => {
    const req = store("products").index("barcode").get(String(barcode).trim());
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

function put(name, value) {
  return new Promise((resolve, reject) => {
    const req = store(name, "readwrite").put(value);
    req.onsuccess = () => resolve(value);
    req.onerror = () => reject(req.error);
  });
}

function remove(name, id) {
  return new Promise((resolve, reject) => {
    const req = store(name, "readwrite").delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function showView(id) {
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === id));
  window.scrollTo({ top: 0, behavior: "instant" });
  if (id === "homeView") refreshDashboard();
  if (id === "inventoryView") renderInventory();
  if (id === "salesView") renderSales();
  if (id === "checkoutView") renderCart();
  if (id === "productView" && !$("productId").value) resetProductForm();
}

async function refreshDashboard() {
  const products = await getAll("products");
  const sales = await getAll("sales");
  $("stockCount").textContent = products.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
  const today = new Date().toDateString();
  const total = sales.filter(s => new Date(s.createdAt).toDateString() === today)
    .reduce((sum, s) => sum + Number(s.total), 0);
  $("todaySales").textContent = money(total);
}

function productSubtitle(p) {
  return `${p.size} • ${p.color} • ${p.kitType} • ${p.sleeve} • Qty ${p.quantity}`;
}

async function renderInventory() {
  const query = $("inventorySearch").value.trim().toLowerCase();
  let products = await getAll("products");
  products.sort((a, b) => a.team.localeCompare(b.team));
  if (query) {
    products = products.filter(p => [p.team, p.size, p.color, p.kitType, p.sleeve, p.barcode]
      .some(v => String(v).toLowerCase().includes(query)));
  }
  const list = $("inventoryList");
  list.innerHTML = "";
  $("inventoryEmpty").classList.toggle("hidden", products.length > 0);
  for (const p of products) {
    const card = document.createElement("article");
    card.className = "item-card";
    card.innerHTML = `<button type="button">
      <div class="item-row">
        <div><h3>${escapeHtml(p.team)}</h3><p>${escapeHtml(productSubtitle(p))}</p></div>
        <span class="price">${money(p.price)}</span>
      </div>
      <p style="margin-top:7px">Barcode: ${escapeHtml(p.barcode)}</p>
    </button>`;
    card.querySelector("button").addEventListener("click", () => editProduct(p));
    list.appendChild(card);
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}

function resetProductForm() {
  $("productForm").reset();
  $("productId").value = "";
  $("quantity").value = 1;
  $("productFormTitle").textContent = "Add Jersey";
  $("deleteProductBtn").classList.add("hidden");
}

function editProduct(p) {
  $("productId").value = p.id;
  $("barcode").value = p.barcode;
  $("team").value = p.team;
  $("size").value = p.size;
  $("color").value = p.color;
  $("price").value = p.price;
  $("quantity").value = p.quantity;
  document.querySelector(`input[name="kitType"][value="${CSS.escape(p.kitType)}"]`).checked = true;
  document.querySelector(`input[name="sleeve"][value="${CSS.escape(p.sleeve)}"]`).checked = true;
  $("productFormTitle").textContent = "Edit Jersey";
  $("deleteProductBtn").classList.remove("hidden");
  showView("productView");
}

async function saveProduct(event) {
  event.preventDefault();
  const id = $("productId").value || uid();
  const barcode = $("barcode").value.trim();
  const existing = await getByBarcode(barcode);
  if (existing && existing.id !== id) {
    toast("That barcode is already in inventory.");
    return;
  }
  const product = {
    id,
    barcode,
    team: $("team").value.trim(),
    size: $("size").value,
    color: $("color").value.trim(),
    kitType: document.querySelector('input[name="kitType"]:checked').value,
    sleeve: document.querySelector('input[name="sleeve"]:checked').value,
    price: Number($("price").value),
    quantity: Number($("quantity").value),
    updatedAt: new Date().toISOString()
  };
  await put("products", product);
  resetProductForm();
  toast("Jersey saved.");
  showView("inventoryView");
}

async function deleteCurrentProduct() {
  const id = $("productId").value;
  if (!id || !confirm("Delete this jersey from inventory?")) return;
  await remove("products", id);
  resetProductForm();
  toast("Jersey deleted.");
  showView("inventoryView");
}

async function addBarcodeToCart() {
  const field = $("checkoutBarcode");
  const barcode = field.value.trim();
  if (!barcode) return;
  const product = await getByBarcode(barcode);
  if (!product) {
    toast("Barcode not found.");
    field.select();
    return;
  }
  const line = cart.find(item => item.product.id === product.id);
  const currentQty = line ? line.quantity : 0;
  if (currentQty >= product.quantity) {
    toast("No more stock available.");
    field.value = "";
    return;
  }
  if (line) line.quantity += 1;
  else cart.push({ product, quantity: 1 });
  field.value = "";
  renderCart();
  toast(`${product.team} added.`);
}

function renderCart() {
  const list = $("cartList");
  list.innerHTML = "";
  $("cartEmpty").classList.toggle("hidden", cart.length > 0);
  let total = 0;
  cart.forEach((line, index) => {
    const lineTotal = line.quantity * Number(line.product.price);
    total += lineTotal;
    const card = document.createElement("article");
    card.className = "item-card";
    card.innerHTML = `
      <div class="item-row">
        <div><h3>${escapeHtml(line.product.team)}</h3><p>${escapeHtml(productSubtitle(line.product))}</p></div>
        <span class="price">${money(lineTotal)}</span>
      </div>
      <div class="cart-controls">
        <button data-action="minus">−</button>
        <strong>${line.quantity}</strong>
        <button data-action="plus">＋</button>
        <button class="remove" data-action="remove">Remove</button>
      </div>`;
    card.querySelector('[data-action="minus"]').onclick = () => {
      line.quantity -= 1;
      if (line.quantity <= 0) cart.splice(index, 1);
      renderCart();
    };
    card.querySelector('[data-action="plus"]').onclick = () => {
      if (line.quantity < line.product.quantity) line.quantity += 1;
      else toast("No more stock available.");
      renderCart();
    };
    card.querySelector('[data-action="remove"]').onclick = () => {
      cart.splice(index, 1);
      renderCart();
    };
    list.appendChild(card);
  });
  $("cartTotal").textContent = money(total);
  $("completeSaleBtn").disabled = cart.length === 0;
}

async function completeSale() {
  if (!cart.length) return;
  const freshProducts = await getAll("products");
  for (const line of cart) {
    const fresh = freshProducts.find(p => p.id === line.product.id);
    if (!fresh || fresh.quantity < line.quantity) {
      toast(`Not enough stock for ${line.product.team}.`);
      return;
    }
  }
  const items = [];
  let total = 0;
  for (const line of cart) {
    const fresh = freshProducts.find(p => p.id === line.product.id);
    fresh.quantity -= line.quantity;
    fresh.updatedAt = new Date().toISOString();
    await put("products", fresh);
    const lineTotal = line.quantity * Number(fresh.price);
    total += lineTotal;
    items.push({
      productId: fresh.id,
      barcode: fresh.barcode,
      team: fresh.team,
      size: fresh.size,
      quantity: line.quantity,
      unitPrice: Number(fresh.price),
      lineTotal
    });
  }
  await put("sales", { id: uid(), createdAt: new Date().toISOString(), items, total });
  cart = [];
  renderCart();
  toast(`Sale completed: ${money(total)}`);
  refreshDashboard();
}

async function renderSales() {
  const sales = await getAll("sales");
  sales.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const list = $("salesList");
  list.innerHTML = "";
  $("salesEmpty").classList.toggle("hidden", sales.length > 0);
  for (const sale of sales) {
    const card = document.createElement("article");
    card.className = "item-card";
    const when = new Date(sale.createdAt);
    const itemCount = sale.items.reduce((sum, i) => sum + i.quantity, 0);
    const detail = sale.items.map(i => `${i.quantity}× ${escapeHtml(i.team)} ${escapeHtml(i.size)}`).join("<br>");
    card.innerHTML = `<div class="item-row">
      <div><h3>${when.toLocaleDateString()} ${when.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"})}</h3>
      <p>${itemCount} item${itemCount === 1 ? "" : "s"}</p></div>
      <span class="price">${money(sale.total)}</span>
    </div><p style="margin-top:10px">${detail}</p>`;
    list.appendChild(card);
  }
}

async function openScanner(targetId) {
  scanTarget = targetId;
  $("scannerModal").classList.remove("hidden");
  $("scannerMessage").textContent = "Point the camera at the barcode.";
  if (!window.Html5Qrcode) {
    $("scannerMessage").textContent = "Scanner library is unavailable. Connect to the internet once, then reopen the app.";
    return;
  }
  try {
    scanner = new Html5Qrcode("reader");
    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 280, height: 130 }, aspectRatio: 1.7778 },
      async decodedText => {
        $(scanTarget).value = decodedText;
        await closeScanner();
        if (scanTarget === "checkoutBarcode") addBarcodeToCart();
      },
      () => {}
    );
  } catch (error) {
    $("scannerMessage").textContent = "Camera could not start. Allow camera access, or type the barcode.";
  }
}

async function closeScanner() {
  if (scanner) {
    try { await scanner.stop(); } catch {}
    try { await scanner.clear(); } catch {}
    scanner = null;
  }
  $("reader").innerHTML = "";
  $("scannerModal").classList.add("hidden");
}

async function exportBackup() {
  const backup = {
    app: "Jersey Vault",
    version: 1,
    exportedAt: new Date().toISOString(),
    products: await getAll("products"),
    sales: await getAll("sales")
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `jersey-vault-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

async function importBackup(file) {
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    if (!Array.isArray(backup.products) || !Array.isArray(backup.sales)) throw new Error("Invalid file");
    if (!confirm("Replace all current inventory and sales with this backup?")) return;
    const tx = db.transaction(["products", "sales"], "readwrite");
    tx.objectStore("products").clear();
    tx.objectStore("sales").clear();
    backup.products.forEach(p => tx.objectStore("products").put(p));
    backup.sales.forEach(s => tx.objectStore("sales").put(s));
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    toast("Backup restored.");
    renderSales();
    refreshDashboard();
  } catch {
    toast("That backup file could not be restored.");
  } finally {
    $("importFile").value = "";
  }
}

function bindEvents() {
  document.querySelectorAll("[data-go]").forEach(btn => btn.addEventListener("click", () => showView(btn.dataset.go)));
  document.querySelectorAll("[data-scan-target]").forEach(btn => btn.addEventListener("click", () => openScanner(btn.dataset.scanTarget)));
  $("productForm").addEventListener("submit", saveProduct);
  $("deleteProductBtn").addEventListener("click", deleteCurrentProduct);
  $("inventorySearch").addEventListener("input", renderInventory);
  $("addBarcodeBtn").addEventListener("click", addBarcodeToCart);
  $("checkoutBarcode").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); addBarcodeToCart(); } });
  $("clearCartBtn").addEventListener("click", () => { cart = []; renderCart(); });
  $("completeSaleBtn").addEventListener("click", completeSale);
  $("closeScannerBtn").addEventListener("click", closeScanner);
  $("exportBtn").addEventListener("click", exportBackup);
  $("importFile").addEventListener("change", e => importBackup(e.target.files[0]));

  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    $("installBtn").classList.remove("hidden");
  });
  $("installBtn").addEventListener("click", async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt = null;
      $("installBtn").classList.add("hidden");
    }
  });
}

async function init() {
  db = await openDb();
  bindEvents();
  await refreshDashboard();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}

init().catch(error => {
  console.error(error);
  alert("Jersey Vault could not start. Please reload the page.");
});
