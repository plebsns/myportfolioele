# plebsns // LAB

A warm, GitHub-inspired engineering workshop portfolio. The site includes six illustrated build case studies, six learning entries, chaptered system walkthroughs, a document library, a demo maker shop and a local admin dashboard.

## Run locally

Use Node.js 20 or newer. Run **npm start**, then open http://127.0.0.1:8080. No install or build step is required. Alternatively, serve the repository with **python -m http.server 8080**. JavaScript modules require HTTP hosting.

Run **npm test** for data, rendering and asset checks. Sample release files can be regenerated with **python scripts/generate-samples.py**.

## Demo boundaries

The projects, measurements, revision logs, equipment, profile, orders and messages are illustrative workshop content. The contact address uses the reserved example domain. The walkthroughs are interactive illustrations with chapter timing, and can be replaced by local video files. Sample PCB and CAD files require engineering review before fabrication.

The cart, orders, messages, settings and dashboard edits are stored in the visitor’s browser using localStorage. The lock button opens a demo dashboard without authentication. Checkout collects no payment and ships nothing. Contact submissions stay in the same browser and send no email. A public deployment needs a server, authenticated administration, a real payment integration and a message delivery service for shared production workflows.

## Customize

### Projects and photos

Edit **src/data.js** to update the profile, projects, equipment and bench entries. Copy a project record with a unique ID and fill in its specs, blocks, BOM and revision history. Revisions contain version, context, observed issue, root cause and fix. Add an image path such as **assets/projects/rover.webp** and an optional six-image gallery. An optional comparison object with before and after paths replaces the illustrated revision diagrams. A local video path replaces the walkthrough player.

### Tutorials and shop

Edit **src/platform-data.js** for learning entries, products, variants, prices in EUR cents and stock counts. Variant prices can be specified in the variantPrices object. Set published to false to hide a learning entry. Edit **src/workspace-data.js** for console notes, FAQs and release metadata.

The lock button opens the local demo dashboard. Use its tabs to edit records, inspect orders and messages, change the announcement or reset demo data. The full-record editor accepts JSON for technical fields. Browser edits override source defaults until reset.

### Documents

Replace files in **assets/files/** and update their entries in **src/workspace-data.js**. The preview pages in **assets/files/documents.json** are the source for the generated sample PDFs and the in-app document reader. Update both the document key mapping in **src/documents.js** and the generator if changing PDF paths.

### Appearance and language

Theme tokens live in **src/cozy.css** and **src/platform.css**. Interface translations live in **src/i18n.js** and **src/locale.js**. Technical entries remain in their authored language. Update metadata in **index.html** and the social image for your deployment.

## Deploy for free

- **GitHub Pages** — In repository Settings → Pages, select deployment from a branch, then main and /(root). The project URL is https://plebsns.github.io/myportfolioele/ once published.
- **Netlify** — Import the repository with no build command and the repository root as the publish directory.
- **Vercel** — Import with the Other preset, no build command and the repository root as the output directory.

All assets and fonts are bundled locally. Hash routes work on static hosts without rewrite rules. Check each provider’s current plan terms before deploying.

## Controls

Press /, Ctrl+K or ⌘K to search. Escape closes dialogs. The theme and language controls save preferences. The pause buttons stop ambient animation, and reduced-motion preferences are respected. Project bookmarks and the Saved filter are local to the browser. The promo code LAB10 applies a 10% demo discount.

See **DESIGN.md** for the design and motion specification.
