# First installation in an existing Lovable site

Use **Avela_Loom_Lovable_v05.zip** with the [exact prompt](Lovable_Prompt_v05.txt). The pack contains a separate page with its own local assets, styles, navigation and simulated checkout. You can keep editing the main site independently.

1. Save your existing website version and record its page URLs. Make a private staging copy, check that it cannot publish automatically and compare the original menus, cart and homepage before editing. Use an isolated staging domain. A noindex tag does not restrict access.
2. Check that the site serves public files from the domain root and that the folder and route `/silver/` are free. If the project uses them, stop and choose a new path before installation.
3. Attach the Lovable ZIP in that copy if the chat accepts and reads ZIPs. Paste the entire prompt. If it cannot read a ZIP, extract it locally. Copy the enclosed `silver` folder into the staging project's existing `public` folder in the file editor or its connected staging branch. Sync and use the same prompt. Keep the original website repository connected.
4. Check that `public/silver/index.html` exists exactly once. The full URL path is `/silver/index.html`. If it redirects to your homepage, the server may be rewriting all requests. Resolve this in staging before adding links. Keep the main application's routing, metadata and redirects intact.
5. Review changes. Expect only the new folder and a normal Silver Jewellery link in the desktop and mobile menus. The shop uses URL fragments after `index.html`. The return link points to `/`. Browser storage uses separate keys beginning with `al:fold:`.
6. Test a hard reload at `/silver/index.html#/product/SJ-N03`, open the guide, save the pendant and add it to the bag. In a fresh session, try standard delivery to Australia with no code. Fold should total US$126 with free standard delivery. A single pair of Pebble twins should total US$73.76 including delivery. Test a decline and retry. Check the original site's menus, pages and cart again before accepting changes.
7. To undo, revert only the installation change on staging or remove the new shop directory and its menu links. Keep later unrelated work. Check the original pages again.

## Edit and rebuild

See [the owner's guide](../START_HERE.md) for day-to-day changes. For a fresh ZIP from the source, install Node 24, Python 3.10+ and Chromium. Run `npm ci --ignore-scripts` and then `python3 scripts/package-lovable.py --test`. The script builds the mock storefront, allows only shop assets, tests a temporary extracted copy in a Vite parent site and writes `release/Avela_Loom_Lovable_v05.zip`. The test includes direct edits to a second copy of the content. Check Lovable's actual upload support and hosting rules in your project.
