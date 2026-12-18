# Hardware engineering portfolio

A static, dependency-free portfolio for electronics, embedded firmware, robotics and fabrication. The six case studies, metrics, status and workbench entries are illustrative samples. Replace them with verified personal information before publishing.

## Run locally

Install Node.js 20 or newer, then run `npm start` from the repository root. Open `http://127.0.0.1:8080`. Set `PORT` to use a different port. No dependency installation or build step is required.

Run `npm test` to validate project data, translations and assets.

## Customize

### 1. Add a project

Edit `src/data.js` and copy an existing object in `projects`. Give it a unique ID, choose domains from `domains`, and fill in the specifications, system blocks, BOM and revision records. Revision records contain five values per revision in this order: version, label, observed issue, root cause, fix. Add optional `links: { GitHub: "https://..." }` for case-study resources. Counts, search, filters and navigation update automatically. Keep descriptions grounded in measurements you can verify.

### 2. Replace illustrations with photos

Put images under `assets/projects/`, then add `image: "assets/projects/robot.webp"` to the project. The card uses a fixed 16:10 frame with lazy loading. Add `gallery: ["assets/projects/assembly.webp", ...]` for the six slots in order: assembly, PCB top, PCB bottom, wiring, CAD, test capture. Supply appropriately sized, compressed images. The original SVG artwork remains the fallback when no image is configured.

### 3. Update the profile and lab

Edit `profile`, `lab`, `equipment` and `bench` in `src/data.js`. Replace the email placeholder to enable clipboard copying. Add profile URLs in `profile.links` and put a CV at `assets/cv.pdf` if desired. Set the CV link to that relative path. Workbench entries reference a project ID. Update the text in `src/i18n.js` for interface translations and `index.html` for the page title and social metadata. Replace `assets/social.png` and its absolute URL with your own preview.

### 4. Deploy for free

**GitHub Pages** — In the repository’s Settings → Pages, choose Deploy from a branch, select `main` and `/(root)`, then save. GitHub publishes the static files. The expected project URL is `https://plebsns.github.io/myportfolioele/` once enabled. See [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

**Netlify** — Use Deploy manually and drop the repository folder containing `index.html`, or connect the repository with no build command and the root as the publish directory. See [Netlify deployment options](https://docs.netlify.com/deploy/create-deploys/).

**Vercel** — Import the repository, select the static/Other preset, leave the build command empty and use the repository root as the output directory. Alternatively use [Vercel Drop](https://vercel.com/drop). Check each provider’s current free-plan terms before deploying.

All asset paths are relative so the site also works under a GitHub Pages project subdirectory.

## Structure

- `index.html` — semantic page shell and social metadata
- `src/data.js` — editable profile, lab, workbench and case studies
- `src/art.js` — original technical SVG illustrations
- `src/i18n.js` — English and Czech interface labels
- `src/app.js` — filters, views, dialogs, command palette, theme and clipboard
- `src/styles.css` — tokens, responsive layout and accessibility styles
- `assets/` — favicon and social preview

Use Ctrl+K or ⌘K for the command palette. The theme button switches between dark and light. The palette also offers a system-theme setting. Language and theme preferences are stored locally. Case studies open in native dialogs with Escape and focus containment.
