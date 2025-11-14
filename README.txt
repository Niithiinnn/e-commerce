ApexPlanet — Static E-commerce Demo (Non-React)
Files included:
- index.html : single-page static app (responsive for desktop & Android)
- styles.css : styling (responsive)
- app.js     : product data, cart, search, filters, BroadcastChannel cross-tab sync
How to run:
1. Unzip the project and open index.html in a browser (Chrome or mobile).
2. For realtime cross-tab sync, open the page in two tabs (same browser) and add items to cart.
Notes:
- Images use Unsplash hotlinks (replace with your own images for production).
- To add your own product list, edit app.js PRODUCTS array or load a JSON file and call renderProducts().
- No backend is included (localStorage used for persistence). For production, integrate APIs (Firestore, Node+MongoDB, Stripe for payments).
