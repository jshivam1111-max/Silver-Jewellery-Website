# Integrating with an existing Lovable site

Use a duplicate project or a branch and back up the existing site and domain configuration. No existing Lovable project, URL or source tree was supplied. Current import capabilities could not be confirmed here. Direct ZIP import and an existing-repository import are not assumed.

## Recommended for an existing site

1. In the existing project identify its connected GitHub repository and the branch Lovable syncs. Save the last known good commit. Avoid replacing its root package.json, routing, database or domain.
2. Use a new folder such as public/silver/ in an existing Vite site that serves public files unchanged. Extract the **contents** of the static build ZIP there. Keep index.html, images/, assets/ and mark.svg together. Confirm the parent build actually copies that folder. If your hosting rewrites every route to the main app, give /silver/ and its static assets priority before the catch-all. Some hosts need an explicit /silver/index.html link. This is an independent store preview with hash routes, so the parent site's CSS and router remain separate.
3. Add a standard navigation link to /silver/ using a normal anchor. Test the preview before publishing any change. Open /silver/#/product/SJ-E01, reload, add a size, change currency and finish a test checkout. Verify all existing routes and the custom domain still work. Keep the review copy private, even if the parent site is public. The static headers file is host-specific and must not be applied to unrelated pages.
4. For an editable standalone project, use the source ZIP at a Vite project root. If your workspace accepts files, supply the ZIP or extracted source. Otherwise transfer the files through a branch of your own connected project and review the diff before syncing. Build with npm ci --ignore-scripts and npm run build, output dist. The generated lockfile belongs to this project only. For an existing app that needs native editing, port components, catalogue and style tokens separately in a branch. Scope the CSS, map hash routes into the parent router, and check React versions first.
5. Revert the preview commit to remove the store. Never upload an .env file, credentials, node_modules, order database or test screenshots into a public directory.

## Suggested instruction for Lovable

> Create a private staging copy of my current project. Preserve the existing homepage, routes, backend and custom domain. Integrate the supplied static Avela Loom build under /silver/ and add a Shop link to that path. Preserve the nested assets and hash navigation. Keep mock checkout, noindex and consent defaults. Do not publish, collect real information or enable payments. Show the changed paths and verify the original pages, /silver/ and the product-to-checkout flow.

The Node service is for local and controlled test use. No Supabase migration, customer account integration or deployment to a live domain was performed.
