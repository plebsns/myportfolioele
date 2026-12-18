# Maker desk design specification

## Direction

The portfolio uses a warm, softly lit maker-desk aesthetic. The information architecture follows familiar repository patterns with a sticky navigation bar, search, a windowed inspector, cards, file releases and an organized footer. Electronics details remain precise while the surrounding language stays conversational.

The hero pairs a centered headline with a green action, a quiet grid, small soldering and desk-lamp illustrations, a pastel signal band and a friendly robot. Decorative images have empty alternative text. They disappear on narrower screens to preserve reading space.

## Color and surfaces

The source of truth is `src/cozy.css`. Shared components inherit the same tokens, including dialogs and form controls.

| Token | Light | Dark |
| --- | --- | --- |
| Page | #FCF8F0 | #202729 |
| Grid tint | #F5EEE3 | #242D2F |
| Card | #FFFCF6 | #293234 |
| Alternate card | #F7F0E5 | #303A3B |
| Hover | #EEE5D7 | #394445 |
| Hairline | #D9CEBD | #435050 |
| Soft border | #E7DDCF | #374344 |
| Strong border | #A49582 | #687574 |
| Primary text | #30382F | #F4EADB |
| Secondary text | #505C50 | #C6C6B8 |
| Muted text | #596457 | #A9B5AA |
| Green action | #287447 | #327650 |
| Link / focus | #32684D | #A1D4B4 |
| Bus | #246B79 | #8BCBD0 |
| Power | #885312 | #E8BA79 |
| Pass | #246840 | #99D5AB |
| Fault | #A34045 | #F0A3A0 |
| CAD | #70519B | #C3B0EB |
| PCB | #286C60 | #92CDBB |

Use the warm card surface for content, the alternate surface for inputs and snippets, and a one-pixel border for separation. Cards use 15px corners, the console uses 18px corners, and actions use 11px corners. Shadows use warm low-opacity layers in light mode and deeper charcoal layers in dark mode. The closing spotlight is a deep green-charcoal band in both themes.

## Typography

Plus Jakarta Sans sets headings at 600–700 weight with mild negative tracking. The hero scales from 39px on small screens to 82px on wide screens. Inter sets body text at 15px with a 1.65 line height. JetBrains Mono is reserved for short technical labels, revisions, file formats and code.

The three variable fonts and their licenses are bundled under `assets/fonts/`. Latin and Latin Extended subsets support English and Czech without a third-party font request. System fonts remain available as fallbacks.

## Layout

- The centered shell is at most 1240px wide, with 40px desktop, 24px tablet and 16px mobile gutters.
- The announcement is dismissible and remembers its state. The navigation is 64px high and sticks to the top.
- The hero has a softly masked 24px grid, warm ambient light and a segmented color band. Decorative desk illustrations appear from 1180px.
- The console uses a 44px window bar and a 225px sidebar. Its search, presets, waveform and three quick actions operate on local sample notes.
- Three engineering cards show power, firmware and CAD snippets. A tile strip separates them from the quote and metric split.
- The build index supports filters, search, sorting and grid/table views. Native dialogs hold case studies, specifications, BOMs and revision logs.
- Downloads, capability cards, inventory, bench sessions, profile, FAQ, contact and the spotlight follow. The footer has four columns and language selection.
- At 850px navigation becomes a drawer. At 600px the console sidebar scrolls horizontally and card groups stack.

## Motion

| Element | Behavior |
| --- | --- |
| Hero | 650ms settle with 60ms stagger |
| Reveals | IntersectionObserver at 0.12 threshold, −40px bottom margin, 22px offset and 0.985 initial scale |
| Reveal easing | 600ms, cubic-bezier(0.16, 1, 0.3, 1), 70ms stagger, once per element |
| Cards | 3px lift and a soft accent shadow over 230ms |
| Ambient light | Slow 22–26s drift behind the hero and quote split |
| Toolchain | 35s linear loop, pausable |
| Scope | 2.4s trace movement, pausable |
| Robot | 5s blink cycle and a short click-triggered wave |
| Scroll | One passive listener schedules at most one animation frame; the robot and tiles shift subtly |
| Metrics | 650ms ease-out from zero, preserving the suffix |
| FAQ | Grid rows expand over 300ms |

The pause controls stop ambient motion across the page and finish pending reveals. Reduced-motion preferences disable animations and reveal content immediately. All controls remain usable without animation.

## Interaction

- Press `/`, Ctrl+K or ⌘K for the command palette. Arrow keys select and Enter opens a result.
- Theme starts from the operating-system preference. The toggle stores a manual choice. The command palette can restore system mode.
- English and Czech interface labels persist locally. Technical project content remains in its authored language.
- The console ranks local notes and links to case studies. It does not execute hardware commands or call an external service.
- Filter changes, FAQ expansion, downloads, clipboard actions and mascot clicks provide brief status feedback.
- Native dialogs contain focus and close with Escape. Focus rings use the theme link color. Status is expressed with text as well as color.
- The contact form validates fields inline and prepares a mailto draft once a real address is configured. The visitor reviews and sends it in their email client.

## Navigation and theater views

- The sticky header carries a 3px reading bar. A passive, frame-coalesced scroll handler updates its scale and the circular back-to-top ring. The ring appears after the hero leaves the viewport.
- Navigation underlines grow from the left over 280ms. Scrollspy highlights the current section. The selected build domain determines which project navigation group is active.
- Dialogs enter with a 14px lift and 0.95 scale over 300ms. Backdrops fade and blur. Closing waits for a 200ms exit before closing the native dialog. The mobile drawer slides from the right.
- Projects, notes, file releases and demos have full-viewport views with sticky breadcrumbs. Shareable hashes include `#project/prj-001`, `#note/power`, `#file/pcb-review` and `#demo/prj-001`.
- Browser Back and Escape return to the overview. Moving between details replaces the current detail history entry. Direct links return to the project index when closed.
- The project theater pairs a visual with a sidebar of specifications, BOM rows and resource actions. Gallery thumbnails update the visual. A configured local video can replace the illustrated demo walkthrough.
- The revision comparison uses a native range input over two layers. Add `comparison: { before: "assets/...", after: "assets/..." }` to a project to use real revision images. The default drawings are illustrative.
- Specs, BOM rows, snippets, example commands and pinouts have copy actions. Saved builds and inspector filter rules persist in local storage. The Saved filter opens the bookmarked set.
- Fine-pointer cards receive a soft cursor-positioned glow. Touch devices retain their normal card styles.

## Editing

Edit `src/data.js` for the profile, projects, equipment and bench entries. Edit `src/workspace-data.js` for console notes, quotes, metrics, downloads and FAQ. Replace all marked sample content and assets with verified material. Original technical artwork lives in `src/art.js`.
