# Visual and interaction specification

## Direction

The interface combines a light engineering canvas with a dark closing section. Dark mode applies the same component geometry to slate surfaces. The reference-inspired motifs are a masked coordinate grid, segmented signal band, original lab robot, windowed inspector, three-column technical cards and an editorial quote/metric split. All project data, quotations and measurements are illustrative until replaced.

## Tokens

The source of truth is `src/design.css`. Components use custom properties so theme changes update every surface together.

| Token | Light | Dark |
| --- | --- | --- |
| `--bg-page` | #FFFFFF | #0D1117 |
| `--bg-grid-tint` | #F6F8FA | #11161F |
| `--bg-card` | #FFFFFF | #161B22 |
| `--bg-card-alt` | #F6F8FA | #1C2128 |
| `--bg-hover` | #EAEEF2 | #21262D |
| `--border-hairline` | #D0D7DE | #30363D |
| `--border-soft` | #E5E7EB | #21262D |
| `--border-strong` | #8C959F | #484F58 |
| `--text-ink` | #1F2328 | #F0F6FC |
| `--text-sub` | #57606A | #A8B2BE |
| `--text-faint` | #59636E | #8B949E |
| `--cta-green` | #1F883D | #238636 |
| `--accent-logic` | #0969DA | #58A6FF |
| `--accent-bus` | #087E98 | #22D3EE |
| `--accent-power` | #A45B00 | #F59E0B |
| `--accent-pass` | #1F883D | #3FB950 |
| `--accent-fault` | #CF222E | #F85149 |
| `--accent-cad` | #8250DF | #A371F7 |
| `--accent-pcb` | #0D8075 | #2DD4BF |

Use the system sans stack after Plus Jakarta Sans and Inter. Headings use tight tracking and 700–800 weight. Readouts, file formats, IDs, revisions and shortcuts use the monospace stack and tabular numerals. Body text uses 1.55 line height. Hairlines are one pixel. Cards use 8px corners and the console uses 12px corners.

## Layout

- The centered shell is at most 1280px wide with 40px desktop, 24px tablet and 16px mobile gutters.
- The announcement is at least 34px high. Its close action persists locally. The 64px navigation remains sticky after the announcement scrolls away.
- The hero centers the portfolio label, fluid headline, two actions and a 72px signal band. A 20px graph grid fades radially behind the text. The band has eight equal color segments and a 12px internal grid. The robot peeks above the band and has a keyboard-operable wave action.
- The toolchain strip is 54px high. Two identical copies of the marks create a seamless horizontal loop. The duplicate is hidden from assistive technology. The pause control also stops ambient console motion.
- The console uses a 42px window bar and a 225px sidebar. The main panel contains a search field, presets, a waveform and three inspection cards. The sidebar selects a view or session. The inspector ranks matching local notes using their terms and displays a linked case study.
- The three engineering snippet cards have distinct PCB, power and CAD accents. Each includes a code-style sample and a button that opens its note in the console.
- The tile divider uses a dense matrix of small colored cells. The quote block and two metric tiles form a 1.55:1 split. Quote arrows and dots select a single quote.
- The project index supports domain filters, text search, sorting and grid/table views. Native dialogs hold specifications, interactive system blocks, BOM rows, revision logs, gallery slots and adjacent-project navigation.
- The file library shows format, revision, description and download action. The provided ZIP contains a conceptual diagram and sample BOM. It contains no production Gerbers.
- Lab inventory, current workbench items, profile, FAQ, contact and the dark spotlight follow the index. The footer has four link groups, language selection and status.
- At 850px the desktop navigation becomes a drawer. At 600px the console sidebar becomes horizontally scrollable, card groups stack and the signal band reduces to 52px.

## Motion

| Element | Behavior |
| --- | --- |
| Hero | 650ms settle, 12px initial offset, 60ms stagger |
| Reveal | IntersectionObserver at 0.12 threshold with a -40px bottom margin, 22px offset and 0.985 initial scale |
| Reveal easing | 600ms, cubic-bezier(0.16, 1, 0.3, 1), 70ms stagger, once per element |
| Card hover | Lift 3px, domain border color and soft shadow over 200ms |
| Button press | Scale to 0.98 while pressed |
| Toolchain | 35s linear loop, pausable |
| Scope | 2.4s trace movement, pausable |
| Robot | 5s blink cycle; click triggers two short waves |
| Scroll | One passive listener schedules at most one animation frame. Scroll position shifts the robot and tile cells |
| Metrics | 650ms ease-out from zero when visible, preserving the suffix |
| FAQ | Grid rows expand from 0fr to 1fr over 300ms |

Reduced-motion preference disables animated movement and reveals content immediately. Pausing motion completes pending reveals and stops ambient animations. The interface remains usable with motion paused.

## Interaction and accessibility

- Native buttons, links, details and dialogs provide keyboard semantics. Dialogs contain focus and close with Escape.
- Press `/`, Ctrl+K or ⌘K to open the command palette. Arrow keys select an entry and Enter opens it.
- Search results are local and deterministic. The console does not call an AI service or execute hardware commands.
- Theme starts from the operating-system preference. The toggle stores a manual choice. The command palette can restore system mode.
- Language selection persists locally. Interface labels are translated into Czech. Technical project content remains in its authored language.
- The contact form validates fields inline and prepares a mailto draft after a real address is configured. The visitor reviews and sends it in their email client. No message is sent by the site.
- Focus rings use the logic accent. Status is expressed with text as well as color. The interface avoids continuous movement of text content.

## Editing

Edit `src/data.js` for profile, projects, equipment and workbench entries. Edit `src/workspace-data.js` for sessions, notes, snippets, quotes, metrics, downloads and FAQ. Replace all marked sample content and file assets before using the portfolio as a factual record. The original SVG artwork is generated in `src/art.js`.
