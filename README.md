# Hardware engineering portfolio

A static, dependency-free engineering portfolio with an animated lab console, six sample case studies, technical notes, a file library and a contact draft form.

The identity, metrics, quotations, specifications, BOM values and debug histories are illustrative. Replace the marked placeholders with verified material before publishing.

## Run locally

Use Node.js 20 or newer and run `npm start` from the repository root. Open `http://127.0.0.1:8080`. Set `PORT` to change the port. No installation or build step is required.

You can also serve the directory with `python -m http.server 8080`. The site uses JavaScript modules, so open it through a local HTTP server.

Run `npm test` to check data consistency, assets and core rendering paths.

## Customize

### Projects

Edit `src/data.js` and copy an object in `projects`. Give it a unique ID, select domains, and fill in the specifications, system blocks, BOM and revision records. Each revision has a version, label, observed issue, root cause and fix. Add optional `links: { GitHub: "https://..." }` for project resources. Counts, search and navigation update automatically.

### Photos

Place compressed images in `assets/projects/`. Set `image: "assets/projects/robot.webp"` on the project and add a `gallery` array with up to six paths. The slots are assembly, PCB top, PCB bottom, wiring, CAD and test capture. The original SVG artwork is used when no image is configured.

### Console, lab and downloads

Edit `src/workspace-data.js` for console views, sessions, searchable notes, snippets, quotes, metrics, downloads and FAQ. Edit `lab`, `equipment` and `bench` in `src/data.js` for the workbench. Session and bench IDs reference projects in that file.

The sample ZIP contains a conceptual power diagram and BOM, with no fabrication Gerbers. Replace it with a validated release and update its description. Replace the sample PDF with your CV, and update the printable coupon and pinout notes as needed.

### Identity and contact

Set `profile` in `src/data.js` to your name, role, location, email and URLs. The contact form prepares a mailto draft after a real email is configured. The visitor reviews and sends it in their email client. No server receives form data.

Interface translations live in `src/i18n.js` and `src/locale.js`. Technical content remains in its authored language. Update the title, description and social image URL in `index.html` and replace `assets/social.png` for your deployment.

## Deploy for free

**GitHub Pages** — Open repository Settings → Pages, select Deploy from a branch, choose `main` and `/(root)`, and save. The expected project URL is `https://plebsns.github.io/myportfolioele/` after publication. See [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

**Netlify** — Connect the repository with no build command and the repository root as the publish directory, or use manual deploy. See [Netlify deployment options](https://docs.netlify.com/deploy/create-deploys/).

**Vercel** — Import the repository with the Other preset, no build command and the repository root as the output directory. You can also use [Vercel Drop](https://vercel.com/drop). Check each provider’s current free-plan terms.

## Controls

- Press `/`, Ctrl+K or ⌘K for the command palette.
- The theme button saves a manual choice. The palette offers a system-theme option.
- The language button and footer selector switch English and Czech.
- Either pause button stops ambient motion across the site. Reduced-motion preferences are respected automatically.
- Escape closes dialogs. Case studies and the contact form use native dialogs with focus containment.
- Detail views have shareable hashes such as `#project/prj-001`. Browser Back returns to the previous view.
- Save builds to the local bookmark list and use the Saved filter to find them again.
- Add `comparison: { before: "assets/...", after: "assets/..." }`, `gallery` paths or a local `video` path to a project to replace sample previews.
- Inspector filter rules and motion preferences are stored locally.

## Design and source

Read [DESIGN.md](DESIGN.md) for the visual tokens, responsive rules, motion timings and interaction behavior.

The site self-hosts Plus Jakarta Sans, Inter and JetBrains Mono as variable WOFF2 subsets. Their SIL Open Font License files are in `assets/fonts/`. The fonts require no external requests.

- `src/design.css` — visual tokens, layout and motion
- `src/styles.css` — shared components and case-study styles
- `src/app.js` — console, search, motion, contact and navigation
- `src/cases.js` and `src/projects-ui.js` — case studies and project index
- `src/art.js` — original technical SVG illustrations
- `src/data.js` and `src/workspace-data.js` — editable content
- `assets/files/` — illustrative downloadable files
