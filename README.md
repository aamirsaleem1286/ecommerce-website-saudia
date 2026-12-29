# CoolNest AC store (Next.js)

Same pages and design as the old HTML store, now with a real backend.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000

- `/` AC size calculator
- `/shop` shop, `/product?id=p1` product page
- `/track` order tracking (order number + phone)
- `/admin` admin panel

## How it works

- `templates/` holds the original HTML pages. `lib/page.js` serves them with the products and settings from the database put into the page.
- `public/` holds the shared CSS and JS (`store.css`, `store.js`, `data.js`).
- `app/api/` is the backend: placing orders (`/api/orders`) and the admin actions (`/api/admin/...`).
- `lib/db.js` talks to SQL Server. It creates the tables `cn_products`, `cn_orders` and `cn_settings` on first run and fills them with the demo data.
- Order totals and stock are checked on the server, not in the browser. Cancelling an order in admin puts its items back in stock.
- Bank details for bank transfers are set in admin Settings and shown only with the shopper's own order.
- The cart and wishlist stay in the shopper's browser.

## Settings (`.env.local`)

- `SQL_*`: SQL Server connection.
- `ADMIN_PASSWORD`: admin panel password. Change it and restart the server.
- `JWT_SECRET`: signs the admin login cookie. Keep it private.
