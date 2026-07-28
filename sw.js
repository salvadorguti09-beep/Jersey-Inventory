:root {
  --bg: #f3f4f6;
  --card: #ffffff;
  --ink: #111827;
  --muted: #6b7280;
  --line: #e5e7eb;
  --accent: #111827;
  --danger: #b91c1c;
  --radius: 18px;
  font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: var(--ink);
  background: var(--bg);
}
* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  background: var(--bg);
  padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom);
}
button, input, select { font: inherit; }
button { cursor: pointer; }
.app-header {
  position: sticky; top: 0; z-index: 10;
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 18px 12px;
  background: rgba(243,244,246,.94);
  backdrop-filter: blur(16px);
}
.app-header h1 { margin: 0; font-size: 28px; letter-spacing: -0.03em; }
.eyebrow { margin: 0 0 2px; font-size: 11px; font-weight: 800; color: var(--muted); letter-spacing: .12em; }
main { padding: 8px 16px 28px; max-width: 680px; margin: auto; }
.view { display: none; }
.view.active { display: block; animation: fade .15s ease; }
@keyframes fade { from { opacity: .45; transform: translateY(4px); } }
.summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
.summary-card { background: var(--card); border-radius: var(--radius); padding: 18px; box-shadow: 0 6px 24px rgba(17,24,39,.05); }
.summary-card span { display: block; color: var(--muted); font-size: 13px; }
.summary-card strong { display: block; margin-top: 8px; font-size: 25px; }
.home-actions { display: grid; gap: 12px; }
.big-action {
  display: grid; grid-template-columns: 44px 1fr; grid-template-rows: auto auto;
  gap: 1px 12px; text-align: left; border: 0; background: var(--card);
  border-radius: var(--radius); padding: 18px; color: var(--ink);
  box-shadow: 0 6px 24px rgba(17,24,39,.05);
}
.big-action > span { grid-row: 1 / 3; font-size: 30px; align-self: center; }
.big-action b { font-size: 17px; }
.big-action small { color: var(--muted); }
.big-action.primary { background: var(--accent); color: white; }
.big-action.primary small { color: #d1d5db; }
.view-title { display: grid; grid-template-columns: 60px 1fr 60px; align-items: center; margin-bottom: 14px; }
.view-title h2 { text-align: center; margin: 0; font-size: 22px; }
.back-button, .small-button, .icon-button {
  border: 0; background: transparent; color: var(--ink); min-height: 44px;
}
.back-button { text-align: left; font-size: 38px; line-height: 1; }
.small-button { text-align: right; font-weight: 700; }
.icon-button { width: 44px; font-size: 28px; }
.search-input, input, select {
  width: 100%; min-height: 48px; padding: 12px 14px; border: 1px solid var(--line);
  border-radius: 13px; background: white; color: var(--ink); outline: none;
}
input:focus, select:focus { border-color: #6b7280; box-shadow: 0 0 0 3px rgba(107,114,128,.12); }
.search-input { margin-bottom: 12px; }
.stack-list { display: grid; gap: 10px; }
.item-card {
  background: var(--card); border-radius: 15px; padding: 14px;
  box-shadow: 0 4px 16px rgba(17,24,39,.045);
}
.item-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.item-card h3 { margin: 0 0 4px; font-size: 16px; }
.item-card p { margin: 0; color: var(--muted); font-size: 13px; }
.price { font-weight: 800; white-space: nowrap; }
.item-card button { border: 0; background: transparent; padding: 8px 0; width: 100%; text-align: left; color: inherit; }
.empty-state { color: var(--muted); text-align: center; padding: 42px 12px; }
.form-card { background: var(--card); padding: 16px; border-radius: var(--radius); display: grid; gap: 15px; }
label, legend { font-size: 13px; font-weight: 700; color: #374151; }
label input, label select { margin-top: 7px; }
fieldset { border: 0; padding: 0; margin: 0; }
legend { margin-bottom: 7px; }
.two-column { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.input-with-button { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin-top: 7px; }
.input-with-button input { margin: 0; }
.scan-button, .secondary-button {
  border: 1px solid var(--line); background: #fff; color: var(--ink); border-radius: 13px;
  padding: 0 16px; min-height: 48px; font-weight: 750;
}
.segmented { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.segmented label { position: relative; }
.segmented input { position: absolute; opacity: 0; pointer-events: none; }
.segmented span {
  display: block; border: 1px solid var(--line); border-radius: 12px; padding: 13px;
  text-align: center; background: #fff;
}
.segmented input:checked + span { background: var(--accent); color: white; border-color: var(--accent); }
.primary-button, .danger-button {
  width: 100%; min-height: 52px; border-radius: 14px; border: 0;
  font-weight: 800; padding: 12px 16px;
}
.primary-button { background: var(--accent); color: white; }
.primary-button:disabled { opacity: .45; }
.danger-button { background: #fee2e2; color: var(--danger); }
.hidden { display: none !important; }
.checkout-scan { background: var(--card); padding: 14px; border-radius: var(--radius); margin-bottom: 12px; display: grid; gap: 10px; }
.checkout-scan .input-with-button { margin: 0; }
.cart-controls { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
.cart-controls button { width: 36px; height: 36px; border-radius: 10px; border: 1px solid var(--line); text-align: center; padding: 0; }
.cart-controls .remove { margin-left: auto; width: auto; padding: 0 10px; color: var(--danger); }
.total-panel {
  margin: 14px 0; background: var(--card); border-radius: var(--radius); padding: 18px;
  display: flex; justify-content: space-between; align-items: center;
}
.total-panel strong { font-size: 28px; }
.backup-card { margin-top: 22px; background: var(--card); border-radius: var(--radius); padding: 15px; }
.backup-card summary { font-weight: 800; }
.backup-card p { color: var(--muted); font-size: 13px; }
.backup-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.file-label { display: flex; justify-content: center; align-items: center; }
.file-label input { display: none; }
.modal { position: fixed; inset: 0; z-index: 100; background: rgba(0,0,0,.7); padding: max(18px, env(safe-area-inset-top)) 16px; }
.modal-card { max-width: 620px; margin: auto; background: white; border-radius: 20px; padding: 14px; }
.modal-header { display: flex; justify-content: space-between; align-items: center; }
.modal-header h2 { margin: 0; }
#reader { width: 100%; overflow: hidden; border-radius: 14px; }
#scannerMessage { text-align: center; color: var(--muted); font-size: 13px; }
.toast {
  position: fixed; left: 50%; bottom: calc(24px + env(safe-area-inset-bottom));
  transform: translateX(-50%); z-index: 200; background: #111827; color: white;
  border-radius: 999px; padding: 11px 17px; font-weight: 700; box-shadow: 0 8px 30px rgba(0,0,0,.25);
}
@media (max-width: 360px) {
  .two-column { grid-template-columns: 1fr; }
  .summary-grid { grid-template-columns: 1fr; }
}
