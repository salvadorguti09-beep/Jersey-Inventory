# Jersey Vault

A phone-first, offline soccer jersey inventory and checkout app.

## Included
- Local-only inventory storage using IndexedDB
- Barcode camera scanning
- Manual barcode entry
- Team, size, color, home/away, sleeve, price, and quantity fields
- Checkout cart and running total
- Automatic stock reduction
- Sales history
- JSON backup and restore
- Installable home-screen web app

## Important iPhone requirement
The app must be served from an HTTPS website for camera access and home-screen installation. It can be hosted free on GitHub Pages, Cloudflare Pages, Netlify, or a similar static host. After the first successful online load, the service worker caches the app and barcode-scanning library for offline use.

All inventory and sales records remain in that iPhone's browser storage. Use Export Backup regularly.
