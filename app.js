<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#111827" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Jersey Vault" />
  <link rel="manifest" href="manifest.webmanifest" />
  <link rel="apple-touch-icon" href="icons/icon-192.png" />
  <link rel="stylesheet" href="styles.css" />
  <title>Jersey Vault</title>
</head>
<body>
  <header class="app-header">
    <div>
      <p class="eyebrow">LOCAL INVENTORY</p>
      <h1>Jersey Vault</h1>
    </div>
    <button id="installBtn" class="icon-button hidden" aria-label="Install app">＋</button>
  </header>

  <main>
    <section id="homeView" class="view active">
      <div class="summary-grid">
        <article class="summary-card">
          <span>In stock</span>
          <strong id="stockCount">0</strong>
        </article>
        <article class="summary-card">
          <span>Today's sales</span>
          <strong id="todaySales">$0.00</strong>
        </article>
      </div>

      <div class="home-actions">
        <button class="big-action" data-go="inventoryView">
          <span>📦</span><b>Inventory</b><small>View and edit jerseys</small>
        </button>
        <button class="big-action" data-go="productView">
          <span>➕</span><b>Add Jersey</b><small>Scan or enter a tag</small>
        </button>
        <button class="big-action primary" data-go="checkoutView">
          <span>🛒</span><b>Sell Jersey</b><small>Scan items and total sale</small>
        </button>
        <button class="big-action" data-go="salesView">
          <span>🧾</span><b>Sales</b><small>Review completed sales</small>
        </button>
      </div>
    </section>

    <section id="inventoryView" class="view">
      <div class="view-title">
        <button class="back-button" data-go="homeView">‹</button>
        <h2>Inventory</h2>
        <button class="small-button" data-go="productView">Add</button>
      </div>
      <input id="inventorySearch" class="search-input" type="search" placeholder="Search team, size, barcode…" />
      <div id="inventoryList" class="stack-list"></div>
      <p id="inventoryEmpty" class="empty-state">No jerseys yet.</p>
    </section>

    <section id="productView" class="view">
      <div class="view-title">
        <button class="back-button" data-go="inventoryView">‹</button>
        <h2 id="productFormTitle">Add Jersey</h2>
        <span></span>
      </div>

      <form id="productForm" class="form-card">
        <input id="productId" type="hidden" />

        <label>Barcode
          <div class="input-with-button">
            <input id="barcode" inputmode="numeric" autocomplete="off" required placeholder="Scan or type barcode" />
            <button type="button" class="scan-button" data-scan-target="barcode">Scan</button>
          </div>
        </label>

        <label>Team name
          <input id="team" required placeholder="Mexico, Barcelona…" />
        </label>

        <div class="two-column">
          <label>Size
            <select id="size" required>
              <option value="">Select</option>
              <option>YXS</option><option>YS</option><option>YM</option><option>YL</option><option>YXL</option>
              <option>XS</option><option>S</option><option>M</option><option>L</option>
              <option>XL</option><option>2XL</option><option>3XL</option><option>4XL</option>
            </select>
          </label>
          <label>Color
            <input id="color" required placeholder="Green" />
          </label>
        </div>

        <fieldset>
          <legend>Jersey type</legend>
          <div class="segmented">
            <label><input type="radio" name="kitType" value="Home" checked /><span>Home</span></label>
            <label><input type="radio" name="kitType" value="Away" /><span>Away</span></label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Sleeves</legend>
          <div class="segmented">
            <label><input type="radio" name="sleeve" value="Short sleeve" checked /><span>Short</span></label>
            <label><input type="radio" name="sleeve" value="Long sleeve" /><span>Long</span></label>
          </div>
        </fieldset>

        <div class="two-column">
          <label>Price
            <input id="price" type="number" min="0" step="0.01" inputmode="decimal" required placeholder="45.00" />
          </label>
          <label>Quantity
            <input id="quantity" type="number" min="0" step="1" inputmode="numeric" required value="1" />
          </label>
        </div>

        <button class="primary-button" type="submit">Save Jersey</button>
        <button id="deleteProductBtn" class="danger-button hidden" type="button">Delete Jersey</button>
      </form>
    </section>

    <section id="checkoutView" class="view">
      <div class="view-title">
        <button class="back-button" data-go="homeView">‹</button>
        <h2>Checkout</h2>
        <button id="clearCartBtn" class="small-button">Clear</button>
      </div>

      <div class="checkout-scan">
        <div class="input-with-button">
          <input id="checkoutBarcode" inputmode="numeric" autocomplete="off" placeholder="Scan or type barcode" />
          <button type="button" class="scan-button" data-scan-target="checkoutBarcode">Scan</button>
        </div>
        <button id="addBarcodeBtn" class="secondary-button">Add to Cart</button>
      </div>

      <div id="cartList" class="stack-list"></div>
      <p id="cartEmpty" class="empty-state">Cart is empty.</p>

      <div class="total-panel">
        <span>Total</span>
        <strong id="cartTotal">$0.00</strong>
      </div>
      <button id="completeSaleBtn" class="primary-button" disabled>Complete Sale</button>
    </section>

    <section id="salesView" class="view">
      <div class="view-title">
        <button class="back-button" data-go="homeView">‹</button>
        <h2>Sales</h2>
        <span></span>
      </div>
      <div id="salesList" class="stack-list"></div>
      <p id="salesEmpty" class="empty-state">No sales yet.</p>

      <details class="backup-card">
        <summary>Backup and Restore</summary>
        <p>Save a copy before changing phones or clearing Safari data.</p>
        <div class="backup-actions">
          <button id="exportBtn" class="secondary-button">Export Backup</button>
          <label class="secondary-button file-label">Restore Backup
            <input id="importFile" type="file" accept="application/json" />
          </label>
        </div>
      </details>
    </section>
  </main>

  <div id="scannerModal" class="modal hidden" role="dialog" aria-modal="true">
    <div class="modal-card">
      <div class="modal-header">
        <h2>Scan Barcode</h2>
        <button id="closeScannerBtn" class="icon-button">×</button>
      </div>
      <div id="reader"></div>
      <p id="scannerMessage">Point the camera at the barcode.</p>
    </div>
  </div>

  <div id="toast" class="toast hidden"></div>

  <script src="https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js"></script>
  <script src="app.js"></script>
</body>
</html>
