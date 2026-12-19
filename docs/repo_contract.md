# Repository and release

Use Node 24.22.3, npm 11.19.1 and package-lock.json. Start in the project root. Run npm ci --ignore-scripts, npm run dev, npm run build, npm run check and npm run test:mobile. Run npm run server after building to exercise the service. Static hosting takes dist/ only. See README.md for Windows and test browser settings.

* edit/home.js, edit/products.js and edit/policies.js hold the common owner changes. They are readable in both packages. See START_HERE.md.
* src/catalogue.js joins edit/products.js with the four selected SJ09 designs in src/content/catalogue.json for the product pages and test service. See docs/content.md. Keep the SJ identifiers and replace proposed variant records only with approved equivalents.
* src/commerce.js owns pure pricing, stock holds and state transitions. server/ adds authentication, durable local state and signed provider notifications. src/analytics.js is the only event mapper.
* tests/ contains deterministic scenarios and browser checks with synthetic data. No network credentials are required.
* public/images/ contains concept WebPs. Replace all concepts with approved originals before launch.

Use separate development and staging environments. Inject keys only into server process variables. Never store secrets in VITE variables. Keep previous dist, source commit and database snapshot together. Deploy to a private staging route first. Revert static files to the previous build for a UI rollback. Quiesce writes and reconcile captured payments and pending notifications before any database restore. Do not roll back a ledger over newer orders. No destructive changes to the existing Lovable project.
