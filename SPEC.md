# vidashbyOS: functional specification (clean-room)

This document describes what the vidashbyOS portfolio site does, how it looks and what it contains. It is written for an engineer who has never seen the existing implementation and must not. It contains no source code and does not describe how the original is organised internally. Where the original shows template-style UI copy, this spec describes only its purpose, length and tone. Write fresh text for those parts.

Target for the new build:

- Plain static files only (HTML, CSS, JS, images, Markdown or pre-rendered HTML). It must deploy unchanged to GitHub Pages, or to Cloudflare (Pages, or a minimal Worker that only serves static assets) straight from the GitHub repository.
- No server, no database, no runtime API, no build-time framework requirement. A small optional build script is fine if its output is committed or produced in CI, but the deployed artefact is static.
- No licence file. "No licence" here means all rights reserved by default, not "The Unlicense". See section 20.

Conventions in this document:

- "Owner content" is text about David Ashby. It appears verbatim in Appendix A and must be used verbatim.
- "Write fresh" marks UI copy you must author yourself. Each one comes with its purpose, approximate length and tone.
- Colours are approximate hex values. "white 10%" means white at 10% opacity over whatever is behind it.
- Times are in milliseconds (ms) or seconds (s).
- "Desktop" means viewport width 768 px or more. "Mobile" means under 768 px. Layout breakpoints used inside apps are 640 px ("small"), 768 px ("medium") and 1024 px ("large").

---

## Contents

1. Concept and overall experience
2. Visual language
3. Boot and welcome sequence
4. The desktop surface (wallpaper, icons, selection)
5. Desktop context menus
6. The dock
7. Windows and window management
8. Notifications ("system voice")
9. About This System modal and Lock screen
10. About app
11. Browser (Portfolio) app
12. Folder app
13. Document (Markdown) viewer
14. Settings app
15. Terminal app
16. Routes, URLs and deep links
17. SEO, metadata and crawler content
18. Persistence
19. Responsive / mobile behaviour
20. Reduced-motion behaviour
21. Accessibility
22. Static hosting notes (server or build-step features and static equivalents)
23. Analytics (out of scope)
24. Known defects in the original, and the intended behaviour
25. Acceptance checklist
- Appendix A: Owner content (verbatim)
- Appendix B: Owner documents (full text)
- Appendix C: Images and other static assets

---

## 1. Concept and overall experience

The site is a personal portfolio presented as a small fictional desktop operating system called **vidashbyOS**. A visitor sees:

1. a short boot screen (logo and progress bar),
2. a full-screen welcome message,
3. a desktop with a wallpaper, a column of desktop icons at the top right and a dock of four apps at the bottom.

The About app opens automatically shortly after the desktop appears.

Apps open in draggable, resizable, glass-like windows with three coloured window buttons (close, minimise, fullscreen) at the top left. Everything is client-side. All content is the owner's (Appendix A and B).

Apps:

| App | How it is reached | Purpose |
|---|---|---|
| About | Dock; auto-opens after boot; route `/about` | Profile card plus tabs: Overview, Projects, Certifications, Experience, System Manual |
| Terminal | Dock; desktop context menu | Fake shell over a read-only virtual filesystem built from the owner content, plus easter eggs and a Snake game |
| Browser (shown as "Portfolio" on the desktop) | Dock; "Portfolio" desktop icon | Mock web browser with tabs, showing a project gallery, project detail pages and the repository index |
| Settings | Dock; desktop context menu (wallpaper); icon context menu (icons) | Wallpaper, dock, icon colour, terminal colour, system info |
| Projects folder | Desktop icon; route `/projects` | File browser listing the six project documents |
| Certifications folder | Desktop icon; route `/certifications` | File browser listing the three certification documents plus education |
| Document viewer | Opening any document; "Résumé" desktop icon; routes `/resume`, `/projects/<slug>`, `/certifications/<slug>` | Renders a Markdown document |

There is **no top menu bar or system bar**. The only persistent chrome is the dock. Notifications are positioned as if a thin bar existed at the top (see section 8).

---

## 2. Visual language

- **Overall:** very dark, glassy, minimal, a "dark macOS" feel. Text is white at varying opacity rather than greys.
- **Page background** (behind everything, and visible if no wallpaper): near-black `#0a0a0c`.
- **Other surface tones:** `#121214`, `#1a1a1e`, `#222226`. Default text `#fafafa`, muted `#a1a1aa`, subtle `#71717a`. Hairline borders `#27272a` / `#1f1f23`.
- **Accents:**
  - Blue `#3b82f6` (hover `#2563eb`) is used for links in documents, the text-selection colour, focus outlines and selected states in Settings.
  - Emerald green (about `#34d399`, with `#10b981` for the solid dot) is used throughout the About and Browser apps: tagline text, active-tab underline, highlight chips, timeline nodes, links, hover borders.
  - Error red is about `#f87171`.
- **Glass surfaces** (windows, notifications, context menu, modal) use black at 60–70% opacity, a strong background blur (about 24 px), a 1 px white 10–20% border, and large soft drop shadows (for example 0 25 px 50 px −12 px black at 80%).
- **Corner radii:** small 4 px, medium 8 px, large 12 px (windows), extra-large 16 px (dock, notifications, modal).
- **Fonts:** one clean geometric sans-serif for UI text and a matching monospace for labels, the terminal, file names and code. The original uses an open-licensed sans/mono pair served from the site itself. Any good open-licensed pair, or system UI and system monospace stacks, is acceptable. Monospace is used heavily for small labels (window titles, icon labels, metadata lines).
- **Scrollbars:** thin (6 px), transparent track, grey thumb at about 30% (50% on hover), rounded. Firefox uses the thin variant.
- **Whole page:** fixed and non-scrolling. The page fills exactly the dynamic viewport height. Overscroll and pull-to-refresh are disabled. Scrolling happens only inside app content areas.
- **Hover transitions:** typically 150 ms. General UI transitions are 150–300 ms.

---

## 3. Boot and welcome sequence

The sequence has four phases: **hidden → booting → welcome → complete**.

### 3.1 First load in a browser session

1. **Hidden (about 100 ms).**
   - Solid black full-screen layer above everything.
   - Centred: a rounded square tile, 80 × 80 px, radius 16 px, white 10% background, containing the monogram "DA" in bold white, about 30 px.
   - 48 px below the tile: a thin progress track, 192 px wide × 2 px tall, rounded, white 10%. Its fill is empty.
2. **Booting (2.5 s).**
   - The progress fill (solid white) grows linearly from 0 to 100% width over 2.5 s.
   - The tile pulses continuously: scale 1 → 1.05 → 1 and opacity 0.8 → 1 → 0.8, over a 2 s ease-in-out loop.
   - A screen-reader-only status line changes from a "preparing" message to a "loading" message (write fresh, 2–3 words each).
3. **Welcome.**
   - The boot layer fades out over 400 ms.
   - The desktop fades in over 600 ms showing **only the wallpaper and vignette**: no icons, dock or windows yet.
   - A full-screen, transparent, clickable welcome overlay appears on top:
     - **Headline:** a large bold headline welcoming the visitor to the OS by name ("vidashbyOS"). Write fresh, a few words. Size is responsive, about 36 px on phones rising to about 72 px on large screens, with tight letter-spacing. The OS name is rendered with a subtle white-to-70%-white horizontal gradient fill. It enters with a bouncy spring from scale 0 and opacity 0 (stiff, lightly damped spring).
     - **Subline:** 0.4 s later, in monospace, white 60%, about 14–18 px: a ">" prompt character followed by the owner's tagline (Appendix A, Profile: tagline). It fades in while rising 10 px over 0.5 s.
     - **Hint:** about 0.9 s after the headline, a tiny monospace hint (white 30%, 12 px) appears 32 px above the bottom edge, telling the visitor they can click anywhere to continue. Write fresh, about 4 words.
   - The overlay dismisses either automatically after 2.5 s or when the visitor clicks anywhere on it. On exit it fades out while blurring (to about 20 px) over 600 ms.
4. **Complete ("curtain up").**
   - Desktop icons fade in and scale from 0.95 to 1 (400 ms, ease-out, 300 ms delay).
   - The dock slides in from off-screen (600 ms with a slight overshoot, 100 ms delay).
   - The window layer fades in (350 ms, 400 ms delay).
   - About **0.8 s after completion**, the About window opens automatically, **unless a window is already open** because the visitor arrived via a deep link (section 16).
   - The session is marked as "booted" (section 18).

### 3.2 Reload or return within the same browser session

If the session is already marked as booted, the site skips straight to **complete**: no boot screen, no welcome overlay, and **no automatic About window**. Deep-linked windows still appear.

### 3.3 Reduced motion

See section 20. Delays shrink to about 50 ms, the welcome is shown for half as long (1.25 s), the About window opens without delay, and springs and slides become quick fades.

---

## 4. The desktop surface

### 4.1 Background layers (bottom to top)

1. **Wallpaper.**
   - The selected image, covering the viewport ("cover" fit), not interactive.
   - While it loads, a flat placeholder of the wallpaper's dominant colour is shown (each wallpaper has a dark dominant colour recorded alongside it).
   - If no wallpaper is set, a **dot-grid pattern** is drawn instead: 32 px cells, each with a tiny centre dot and very short horizontal and vertical ticks, white at about 8% opacity, over the `#0a0a0c` background.
2. **Vignette.** Always present. A radial elliptical gradient (80% × 60% of the viewport, centred). It is transparent to 40% radius, black about 18% at 70%, and black about 60% at the edges.
3. Desktop icons, the selection rectangle, windows, the dock, notifications, context menus, the modal and the lock screen, in that order.

### 4.2 Wallpapers

- Provide **9 wallpapers**: dark, abstract, high-resolution images (fluid shapes, swirls, waves, deep-sea tones; mostly blue, plus some red, pink and purple), each with a short display name.
- One is the default: a dark blue fluid abstract.
- **Create or license original images.** Do not reuse the original's files.
- Mobile uses the same set.
- If the saved wallpaper is not in the current set (for example after a change to the set), fall back to the default automatically.

### 4.3 Desktop icons

**Placement**
- A vertical column, right-aligned, 16 px from the top and right edges, 8 px gap between icons.
- Only visible in the **complete** phase.

**Items, in order**

| Label | Icon kind | Action on open |
|---|---|---|
| Projects | folder | opens the Projects folder window |
| Certifications | folder | opens the Certifications folder window |
| Résumé | file (document glyph) | opens the Document viewer on the résumé, window title "Résumé" |
| Portfolio | file (document glyph) | opens the Browser app |

**Appearance**
- Each icon is an 80 px wide tile with 8 px padding.
- It contains a 56 × 56 px rounded (8 px) graphic area and a label below (6 px gap).
- **Folder glyph:** an outline folder about 56 px with a 1.5 px stroke, filled at 20% with the current **icon colour** (section 14.4). The stroke is at 70% opacity, 90% when selected.
- **File glyph:** an outline document with lines, about 40 px, in the icon colour at 80% (100% when selected).
- **Label:** monospace 12 px, white 90%, no wrapping, with a dark text shadow for legibility. When selected, the label gets a small rounded background of the icon colour at 60% and white text without a shadow.
- Graphic area background: transparent, white 5% on hover, white 10% when selected.
- Hover scales the tile to 1.02. Pressing scales it to 0.98.

**Interaction**
- **Single click:** selects that icon only and deselects others.
- **Double click** (two clicks within 300 ms): plays a short "squash" (scale 1 → 0.92 → 1.02 → 1 over 300 ms), clears the selection, and opens the app 100 ms later.
- **Keyboard:** icons are focusable (visible white 40% focus ring). Enter or Space opens immediately with the same squash.
- **Dragging (desktop only):** an icon can be picked up. It lifts (scale 1.05, soft shadow, on top of other icons) and follows the pointer, but on release it **springs back to its original place**. Icons cannot be rearranged. A drag longer than 5 px does not count as a click. If the browser window loses focus mid-drag, the icon snaps back instantly.
- Right-clicking an icon opens the icon-colour menu (section 5.2).
- Before scripts run, each icon should be a real link to its route (or to `/` for Portfolio) so crawlers can follow it. Once the app is interactive, it must not show a link preview in the browser status bar on hover. The original removes the link target after start-up.

### 4.4 Rubber-band selection

- Pressing the primary button on **bare desktop** (not on an icon, window or dock) and dragging draws a selection rectangle.
- The rectangle has a 1 px white 15% border, white 5% fill and 2 px radius. It is drawn correctly in any drag direction.
- While dragging, every desktop icon whose box intersects the rectangle becomes selected (and others deselected).
- On release the rectangle disappears and the selection remains.
- Clicking bare desktop without dragging clears the selection.

---

## 5. Desktop context menus

There are two menus. Both use the same styling:

- Minimum width 180 px, 8 px radius, 4 px inner padding, white 10% border, black 70% glass with blur, large shadow.
- The menu appears at the pointer and is nudged to stay 8 px inside the viewport. It opens with scale 0.95 → 1 and a fade over 100 ms.
- Items are full-width rows: a 16 px line icon at 70% opacity and a 14 px label in white 80%. Hovered rows get a white 10% background and white text. Separators are 1 px white 10% lines with 4 px vertical margin.
- The menu closes on Escape, on clicking outside it, or on another right-click elsewhere.
- Right-clicking **inside a window** shows **no menu at all**: the native menu is suppressed and no custom menu appears.

### 5.1 Desktop background menu

This menu opens on right-click on the wallpaper or vignette. The item labels are functional names. Write fresh labels with the same meaning.

| Item (meaning) | Icon | Effect |
|---|---|---|
| About this system | info | Opens the "About This System" modal (section 9.1) |
| Open terminal | terminal | Opens or focuses the Terminal |
| Change wallpaper | image | Opens or focuses Settings on the Wallpaper panel |
| Refresh | circular arrow | Replays the desktop entrance animation (icons, windows layer and dock re-enter as in phase "complete") |
| *(separator)* | | |
| Developer | code brackets | Lets the **next** right-click anywhere show the browser's native context menu (once), and fires the "developer" notification |
| *(separator)* | | |
| Lock system | padlock | Shows the lock screen (section 9.2). This row is styled as destructive: red text (about `#f87171`) with a red-tinted hover |

### 5.2 Icon-colour menu

This menu opens on right-click on a desktop icon **or a dock icon**. It contains:

- a small heading (12 px, white 50%) naming the menu as icon colour,
- a 5 × 2 grid of 24 px colour swatches for the 10 palette colours (section 14.4). The current colour has a white 60% ring. Swatches scale to 1.25 on hover. Clicking one applies it immediately to desktop icons and dock icons, and closes the menu,
- a separator,
- one row with a palette icon that opens Settings on the Icons panel ("more in settings" in meaning).

---

## 6. The dock

### 6.1 Items

The same four items appear in this order on desktop and mobile:

| Label | Glyph | Opens |
|---|---|---|
| About | "i" in a circle | About |
| Terminal | terminal prompt in a rounded square | Terminal |
| Browser | globe | Browser |
| Settings | gear | Settings |

### 6.2 Placement and size

- **Position** (user setting): bottom (default; 12 px from the bottom, centred horizontally), left (12 px from the left, centred vertically) or right (12 px from the right, centred vertically).
- **Icon size** (user setting): small 40 px, medium 50 px (default), large 64 px.
- **Spacing:** desktop gap 12 px and padding 12 px; mobile gap 8 px and padding 8 px.
- **Platform:** the dock "platform" behind the icons has a **fixed thickness** of icon size plus twice the padding. When icons magnify they grow outward past the platform edge (upward for a bottom dock, toward the screen centre for side docks).
- **Platform styling:** 16 px radius, background rgb(50,50,50) at 65%, 20 px backdrop blur, a 0.5 px white 15% outline, a 0 8 px 40 px black 55% shadow, and a faint inner top highlight.

### 6.3 Icons

- Squircle shape (corner radius about 22.5% of the size).
- Background: a 145° gradient of the user's **icon colour** from 80% to 50% opacity, with soft layered drop shadows and a faint inner top highlight.
- A glossy overlay on the top half fades from white 25% to transparent.
- The glyph is white, half the icon size, with a small drop shadow.
- **Tooltip:** shows on hover. It is a dark grey rounded label (about `#1f2937` at 95%, 14 px medium white text, small diamond arrow pointing at the icon). It sits above the icon for a bottom dock, to the right for a left dock and to the left for a right dock. It fades in while sliding about 4 px (150 ms).
- **Running indicator:** a 4 px white 80% dot, 6 px outside the icon on the screen-edge side. It shows while the app has a window, open or minimised. It pops in and out (scale and fade, 150 ms).

### 6.4 Magnification (desktop only, user setting, default on)

- As the pointer moves along the dock, each icon within 150 px (measured along the dock axis) grows toward a maximum of 1.54 × its base size.
- Growth follows a smooth bell (cosine) curve: full size directly under the pointer, base size at 150 px.
- Size changes are spring-smoothed (snappy, slightly soft).
- When the pointer leaves, all icons return to base size.

### 6.5 Interaction

- **Click or tap:** opens the app, or focuses and restores it if already open or minimised. The icon does a "happy bounce": it rises 18 px, falls, rises 6 px and settles, over 0.5 s. It also scales to 0.92 while pressed. Magnification is paused for 0.5 s so the bounce does not stick. The tooltip hides, and focus is released so touch devices do not keep a highlight.
- **Keyboard:** icons are focusable. Enter or Space opens the app with the bounce. Arrow keys move between dock items (Right/Down for next, Left/Up for previous, wrapping), Home goes to the first, End to the last. The focused item has a white 60% ring with an offset. (See section 24: the new build must move real focus.)
- Pressing on the dock never starts a desktop rubber-band selection.
- Right-click on a dock icon opens the icon-colour menu.
- Before scripts run, each dock icon should be a link to the app's route where one exists (`/about`; otherwise `/`).

### 6.6 Visibility

- The dock is hidden during boot (until **complete**) and while **any window is fullscreen**.
- Hiding and showing is a slide of about 120 px off-screen in the direction of its edge. It is not a fade, because fading a blurred surface flickers.
- Entrance: 600 ms with a slight overshoot and 100 ms delay on desktop; 300 ms ease-out on mobile. Hiding is immediate (no delay).
- Changing the dock position in Settings animates the dock out and back in at its new edge.

---

## 7. Windows and window management

### 7.1 Instances and stacking

- **One window per app.** Opening an app that already has a window brings that window to the front and restores it if minimised. (See section 24 for what must happen to its content.)
- Windows stack in order of most recent focus. The active window is drawn above all inactive windows. A fullscreen window is above everything except notifications, menus, the modal and the lock screen.
- Pressing anywhere inside a window focuses it.
- When the active window is closed or minimised, focus passes to the topmost remaining **open** window, or to none.

### 7.2 Default sizes and positions (desktop)

| App | Width × height (px) |
|---|---|
| Terminal | 780 × 520 |
| About | 860 × 600 |
| Settings | 680 × 480 |
| Browser | opens "maximised": viewport width − 64, viewport height − 112 |
| Projects folder | 700 × 450 |
| Certifications folder | 700 × 450 |
| Document viewer | 900 × 650 |

- **Placement for new windows except the Browser:** centred horizontally, and centred vertically in the area above an 80 px strip reserved for the dock. Each new window is offset diagonally by 24 px × (number of windows already present, modulo 6), so a stack cascades. A window is never placed left of x = 16 or above y = 8.
- **Browser placement:** at (32, 16).
- **Deep links:** compute these from the **actual** viewport on load. (The original assumes a 1440 × 900 viewport for deep links; see section 24.)

### 7.3 Window chrome

- **Body:** 12 px radius and a 1 px border (white 20% when active, white 10% when inactive). Background black 60% with about 24 px backdrop blur. Shadow 0 25 px 50 px −12 px black 80%, plus a 1 px white 10% outer ring when active. Border colour, shadow and radius changes transition over 200 ms.
- **Header** (44 px tall, white 5% bottom border, 16 px horizontal padding, 12 px gaps):
  - At the left, the three **window buttons**, 12 px circles with an 8 px gap:
    - close: red `#ff5f57`, hover `#ff3b30`,
    - minimise: yellow `#febc2e`, hover `#f5a623`,
    - fullscreen: green `#28c840`, hover `#1fb636`.
    - On hover of a button, a tiny dark glyph appears inside it: × for close, − for minimise, + for fullscreen (− when already fullscreen).
    - Each button has a matching coloured focus ring. While pressed it drops to 80% opacity and scales to 0.9 (no scale under reduced motion).
    - On coarse pointers (touch) each button gets an invisible 40 × 40 px hit area and the gap widens to about 14 px.
    - Accessible names: close window, minimise window, enter/exit fullscreen.
  - The **title** is centred in the remaining space: monospace 12 px, white 50%, truncated with an ellipsis.
  - A 52 px invisible spacer at the right keeps the title visually centred.
- **Content area:** fills the rest and scrolls if needed (each app manages its own inner scrolling).
- **Loading placeholder:** shown while an app is loading. A softly pulsing 32 px rounded square above a short pulsing bar, centred.

### 7.4 Moving

- Windows are dragged **by the header only**. Pressing the window buttons does not start a drag.
- Dragging is direct: no momentum and no elastic overshoot.
- The window is confined to the viewport with a 16 px margin on the left, right and bottom and an 8 px margin at the top. On release the final position is clamped to these limits and remembered for the session.
- **Double-click on the header** springs the window to the centre of the area above the 16 px bottom margin.
- Fullscreen windows and edge-to-edge mobile windows (section 19) cannot be dragged.

### 7.5 Resizing (desktop only, not when fullscreen)

- There are 8 invisible handles:
  - 4 edges, 8 px thick, straddling the border and inset 8 px from the corners,
  - 4 corners, 12 × 12 px.
- Each handle shows the matching resize cursor.
- Dragging the right or bottom edge grows the window in that direction. Dragging the left or top edge moves that edge, keeping the opposite edge fixed.
- Minimum size is 300 × 200 px. The new size and position are remembered for the session.

### 7.6 Window buttons

- **Close:** removes the window. Its app state is discarded; reopening starts fresh. Animation: fade out and scale to 0.96 over 150 ms.
- **Minimise:** hides the window but keeps it, with its state, "running". Animation (about 0.4 s, anticipating ease): the window shrinks to 20% scale while moving down toward the dock area (to about 40 px above the bottom of the viewport), fading out over 0.25 s.
  - To restore, open the app again from the dock, a desktop icon or a file.
  - The Folder and Document viewer apps have no dock icon, so a minimised folder or document window comes back only by opening it again from the desktop or a folder.
- **Fullscreen:** toggles. In fullscreen the window covers the entire viewport with square corners and no border, and the dock slides away. Toggling focuses the window. Minimising or closing a fullscreen window exits fullscreen. There is no keyboard shortcut to exit fullscreen.
- **Opening animation:** scale 0.96 → 1 with a snappy spring.
- **Under reduced motion:** no scale animations on open, close or minimise.

### 7.7 Window titles

| Window | Title |
|---|---|
| Terminal | "Terminal" |
| About | "About" |
| Settings | "Settings" |
| Browser | "Browser" |
| Projects folder | "Projects" |
| Certifications folder | "Certifications" |
| Document viewer | the document's display name (for example "n8n-workflows.md", "education.md") or "Résumé" for the résumé |

---

## 8. Notifications ("system voice")

### 8.1 Behaviour

- Notifications are short, dry, slightly playful "OS inner monologue" messages.
- Each kind fires **at most once per browser, ever**. Seen kinds are remembered permanently (section 18).
- Only one shows at a time. Others queue. The next one appears 0.8 s after the previous one leaves.
- Each auto-dismisses after **5.5 s**.
- Notifications appear only once the desktop UI is visible.

### 8.2 Placement and look

- **Desktop:** fixed 56 px from the top and 24 px from the right. Width 280 px minimum, about 384 px maximum.
- **Mobile:** fixed 48 px from the top, centred, full width minus 32 px, about 448 px maximum.
- **Pill:**
  - 16 px radius, white 15% border, black 60% glass with blur, deep shadow plus a faint white outer ring, padding 12 × 16 px.
  - Title in 14 px medium white 90%. Optional message below in 12 px white 50%.
- **Entrance:**
  - desktop: slides in 100 px from the right with a fade,
  - mobile: slides down 80 px from above,
  - reduced motion: fade only.
  - Exit reverses the entrance.
- **Desktop dismiss:** hovering reveals a small 20 px circular close button (white 10% fill, white 20% border, thin ×) overlapping the pill's top-left corner.
- **Mobile dismiss:** a 32 × 4 px white 20% grab bar sits at the top centre. Swiping the pill up more than 30 px dismisses it immediately. It is vertically draggable with an elastic feel.
- **Accessibility:** the region is labelled as system notifications. Each pill is announced politely.

### 8.3 Notification kinds

All titles and messages: **write fresh**. Title 2–6 words; message optional, at most about 8 words. Tone: terse, confident, a little wry.

| # | Trigger | Purpose of the copy |
|---|---|---|
| 1 | First visit ever: 1.5 s after boot completes | Welcome to the OS by name; invite the visitor to explore and click around |
| 2 | A later visit (welcome already seen, this one not yet): 1.2 s after boot completes | Welcome back; things are as you left them |
| 3 | The first of the four "exploration" windows (About, Browser, Projects folder, Certifications folder) opens: 0.6 s after it opens | Acknowledge they are in; everything is interactive |
| 4 | All four exploration windows have been opened within one page session | Congratulate them on finding everything; note their curiosity |
| 5 | Any dock setting changed in Settings | Point out that everything is customisable |
| 6 | Wallpaper chosen in Settings | Short confirmation that visual preferences changed (title only) |
| 7 | Terminal window opened | Command line is active; suggest typing the help command |
| 8 | A hidden terminal command run (section 15.7) | Hint that they found a hidden feature |
| 9 | Desktop menu "Developer" item | Acknowledge a developer; explain that the next right-click gives the native browser menu |

Ordering requirement for a first-time visitor: notification 1 must show **before** notification 3. The About window auto-opens after boot and would otherwise trigger 3 first. See section 24.

---

## 9. About This System modal and Lock screen

### 9.1 About This System modal

- **Opens** from the desktop menu.
- **Backdrop:** full-screen black 40% with a light blur. It fades in over 200 ms.
- **Card:** centred, 320 px wide, 16 px radius, white 10% border, black 70% glass, 32 px padding. It springs in from scale 0.9 and exits to scale 0.98, 10 px lower, faded.
- **Content, top to bottom, centred:**
  - 80 px circular avatar (2 px white 20% border),
  - the owner's name (20 px semibold),
  - the owner's title (monospace 14 px, white 60%),
  - a 1 px divider with 24 px margins,
  - three label/value rows (label monospace 12 px white 40% on the left, value monospace 14 px white 80% on the right):
    - **Uptime:** time since the page was loaded, shown as minutes ("Nm") under an hour or "Hh Mm" above, refreshed every minute while open,
    - **Version:** 1.0.0,
    - **Kernel:** from Appendix A, OS branding.
- **Close:** a small × button at the top-right (white 40%, round hover background), clicking the backdrop, or pressing Escape.
- **Accessibility:** a modal dialog labelled by the name heading.

### 9.2 Lock screen

- **Opens** from the desktop menu. It sits above everything, including the modal.
- **Backdrop:** full-screen black 80% with strong blur. Fades in over 400 ms.
- **Centre, top to bottom:**
  - a large clock (light weight, about 72 px, 96 px on medium screens) in 24-hour **HH:MM** format,
  - below it the date as "Weekday, Month Day" (for example "Saturday, December 13"), 18–20 px, white 60%,
  - 48 px lower, a 96 px circular avatar and the owner's name (20 px medium white).
  - The clock and date drop in from 20 px above. The avatar block scales in from 0.9. Both use springs with 100 ms and 200 ms delays.
- The clock updates every second while locked.
- **Bottom hint:** 48 px from the bottom, monospace 14 px, white 40%, a short instruction to click to unlock. Write fresh, about 4 words. Fades in after 0.5 s.
- **Unlock:** clicking anywhere, or pressing Enter or Space while it is focused, unlocks. There is no password. The whole screen is one focusable control with an accessible name about unlocking.

---

## 10. About app

**Window:** 860 × 600. On mobile it is edge-to-edge (section 19). The app opens on the **Overview** tab every time it opens.

### 10.1 Layout

- **Desktop (medium and up):** a 176 px left sidebar (profile card) and a right column (tab bar and tab content).
- **Mobile:** the profile card sits on top as a compact horizontal block, with tabs and content below.

### 10.2 Profile sidebar

- **Panel:** background white 2%; a white 5% divider (right border on desktop, bottom border on mobile); padding 16–20 px.
- **Avatar:**
  - circle, 80 px on desktop and 64 px on mobile, with a white 10% ring and offset,
  - at its bottom-right, an "online" badge: a 12 px emerald dot on a small dark circle, with a continuously expanding and fading ping ring.
- **Text block:** centred on desktop, beside the avatar on mobile.
  - Name: 16 px semibold white.
  - Title: 12 px white 50%.
  - Metadata, 12 px white 40%: a map-pin icon with the location, and a tiny uppercase "TZ" label with the timezone in monospace. Stacked on desktop, in one row on mobile.
- **Divider:** 1 px white 5%.
- **Four action buttons:** Email (envelope icon, `mailto:` link), GitHub, LinkedIn, n8n (workflow icon).
  - Desktop: full-width buttons with icon and label (12 px medium).
  - Mobile: a centred row of 44 × 44 px icon-only squares.
  - Styling: background white 5%, text white 70%, white 10% background and white text on hover, 6 px radius.
  - External links open in a new tab, with no opener or referrer. Email opens the mail client.
  - Accessible names: "send email to David", "view GitHub profile", "view LinkedIn profile", "view n8n creator profile" (in meaning).

**Important for all apps:** external links inside a draggable window must open reliably. Window dragging must never swallow link clicks. The original forces external links to open in a new tab programmatically.

### 10.3 Tab bar

- **Tabs, in order:** Overview, Projects, Certifications, Experience, System Manual.
- **Styling:** a horizontal strip with a white 5% bottom border. It scrolls horizontally if narrow. Tabs are 12 px medium: white when active, white 40% otherwise (60% on hover).
- **Active indicator:** a 1 px emerald (80%) underline that **slides** between tabs with a snappy spring.
- **Panel change:** the content fades and slides 8 px over 150 ms.
- **Accessibility:** a proper tab list, with tabs and tab panels linked to each other.

### 10.4 Overview tab

Everything here is owner content from Appendix A. The tab has 20 px padding and 24 px vertical rhythm between sections.

1. **Intro:**
   - the tagline in monospace 12 px emerald, prefixed with "> ",
   - the lede paragraph, 14 px white 70%, relaxed line height,
   - a row of monospace 11 px items: the email (mailto link), the phone (tel link) and the location. Links are white 50% and turn emerald on hover.
2. **Stats grid:** 4 stats in a 2-column grid (4 columns on small screens and up), separated by 1 px hairlines (white 6%), inside a rounded bordered box. Each cell has a black 40% background, the value in 20 px semibold white and the label in 11 px white 40%.
3. **Skills** (section heading in monospace 14 px white 70%): 5 groups. Each has a group name (12 px medium white 60%) and its skills as small rounded chips (monospace 10 px, white 6% background, white 50% text).
4. **Highlights:** 2 bordered cards (1 column, 2 on small screens and up). Each has a title (12 px medium white 80%) and detail (12 px white 40%).
5. **Communities:** 2 bordered cards. Each has:
   - a badge chip (the featured community's chip is emerald: emerald 15% background, emerald text),
   - the name (14 px medium white 80%),
   - the description (12 px white 40%),
   - a call-to-action link (12 px medium emerald, underline on hover).

### 10.5 Projects tab

1. Section heading (owner content: "Portfolio").
2. **Six project cards** (1 column, 2 columns on large screens):
   - bordered, rounded, white 2% background,
   - a 16:9 thumbnail at the top: the project image, cover fit, animated GIFs allowed. If a project has no image, show a black 40% box with the project's **thumb text** centred in emerald monospace.
   - then, with 16 × 12 px padding:
     - repository line, monospace 10 px white 35%: the repo path, and if present, " | " plus repo metadata,
     - title, 14 px medium white 85%,
     - description, 12 px white 45%,
     - chips: the highlight chip first (emerald) if present, then the tags,
     - links (labelled; emerald 12 px).
3. **Repository index** (heading "More from GitHub", owner content). This block is shared with the Browser app.
   - **Filter chips**, one per category including "All":
     - rounded-full, 11 px,
     - inactive: white 10% border, white 50% text,
     - active: white fill with black text.
     - They act as toggle buttons (pressed state exposed) inside a group with a hidden legend about filtering repositories.
     - Default is "All".
   - **Grid** (1 column, 2 on small screens and up) of repository cards. Each card is a link to the repo (new tab) with:
     - the name in monospace 12 px medium white 80%,
     - the description in 11 px white 45%,
     - meta in monospace 10 px white 30%.
     - Bordered and rounded. On hover the border turns emerald 40% and the background white 3%.
   - **Link below the grid:** "All N repositories on GitHub", where N is the first stat value (58), pointing to the all-repositories URL.

### 10.6 Certifications tab

- For each of the 3 certification groups: the group label as a section heading, then a bordered, rounded list with hairline dividers. Each row has:
  - the certification name (12 px medium white 80%),
  - "issuer | dates" (11 px white 40%).
- Then an "Education" section in the same format, with "school | dates".

### 10.7 Experience tab

- Heading "Experience".
- A vertical timeline: a 1 px white 10% line on the left. Each entry has:
  - a 10 px node on the line (emerald ring; filled emerald for current roles, black for past ones),
  - the date range (monospace 10 px white 35%),
  - "Role | Org" (14 px white 85%, the org in emerald),
  - the description (12 px white 45%).
- Entries are listed in the order given in Appendix A.

### 10.8 System Manual tab

**Write all copy fresh.** Structure:

1. **A grid of six info cards** (1 column, 2 on small screens and up). Each card has white 4% background (6% on hover), a small uppercase label (11 px, letter-spaced, white 30%) and a value (14 px white 60%). If the value is a link it is emerald 80%, underlined.
   - What the OS is: one sentence explaining the portfolio runs like an operating system (apps, folders, terminal).
   - Easter eggs: a teasing one-liner hinting to try the terminal.
   - Built with: the new build's actual technology list.
   - Source code: link text and target are the owner's source repository (Appendix A, Profile: sourceUrl).
   - Credits or acknowledgements: the original had a credit to a third-party template here. **The new build must not credit or reference that template.** Use this card for something else (for example a colophon or design credit for wallpapers), or drop it and keep five cards.
   - Contact: the owner's email as a mailto link.
2. **Two collapsible sections**, both collapsed by default:
   - Each is a bordered rounded box. The header row is a button showing the title (12 px medium white 70%) with a subtitle line (10 px white 30%, an "effective <date>" line), and a small triangle on the right that rotates 90° when open. The expanded state is exposed to assistive technology.
   - Expanded content: paragraphs, each with a small heading (14 px medium white 50%) and body (12 px white 40%).
   - **Privacy policy** (about 9 short paragraphs): what the site is (personal portfolio, collects as little as possible); no third-party analytics or tracking; local storage holds only UI preferences and never leaves the device, and can be cleared; no personal data collected unless the visitor makes contact; no cookies; the static host may keep standard access logs; not directed at children under 13; visitor rights and the contact email; changes will be posted with a new effective date.
   - **Terms of use** (about 8 short items): personal portfolio operated by the owner, use implies agreement; permitted personal, non-commercial viewing; a 5-item bulleted list of prohibited conduct (unlawful use, unauthorised vulnerability probing, automated scraping without consent, spam or malware, disruption); intellectual property; third-party links disclaimer (GitHub, LinkedIn, n8n, Skool and others); "as is" warranty disclaimer; governing law; contact email.
   - The **intellectual property** paragraph must be rewritten for the new reality. Content and code are owned by David Ashby; the source is publicly viewable but no licence is granted (all rights reserved). It must **not** mention any Creative Commons licence or the old template.
   - The governing law in the original is the State of Utah, United States. Confirm with the owner.

---

## 11. Browser (Portfolio) app

**Window:** opens maximised (section 7.2); edge-to-edge on mobile. It imitates a dark Chromium-style browser.

### 11.1 Chrome

- **Tab strip:** 36 px tall, background `#202124`, 8 px side padding.
  - Each tab is up to 180 px wide, 32 px tall, with rounded top corners. The active tab is `#323639`; inactive tabs are `#202124` (`#2a2a2e` on hover).
  - A tab shows its label (12 px white 80%, truncated) and a 16 px round close button with a small ×.
  - After the last tab there is a round "+" new-tab button.
- **Address row:** 40 px tall, background `#323639`, white 5% bottom border.
  - Back and Forward arrow buttons (28 px round). Back is enabled only when the current tab shows a project page. Forward is always disabled (30% opacity).
  - Then a pill-shaped address field (`#202124`) with a small padlock icon and the URL in monospace 12 px white 60%, truncated:
    - home: `https://vidashby.com/portfolio`
    - project page: `https://vidashby.com/portfolio/<slug>`
  - The address is display-only. It cannot be edited.
- **Page area:** background `#1a1a1e`; scrolls vertically.

### 11.2 Home page ("Portfolio")

- Centred column, max about 896 px, 24 × 32 px padding.
- **Header:** the owner's tagline in monospace 12 px emerald with "> ". Below it a bold 30 px heading and a 14 px white 50% intro sentence (both in Appendix A, Browser app).
- **Project grid:** 1 / 2 / 3 columns (small and large breakpoints). Each project is a button card:
  - rounded 12 px, white 5% border, white 2% background,
  - 16:9 image (or emerald thumb text), then the title (14 px semibold, turns emerald on hover), the description clamped to 3 lines (12 px white 50%), and a "read more" style link label in emerald at the bottom,
  - on hover the border turns emerald 30% and the background white 5%.
- **Below the grid:** a "More from GitHub" heading (18 px semibold) and the same repository index as the About app (section 10.5), without its own heading.

### 11.3 Project page

- Centred column, max about 768 px.
- Content, top to bottom:
  - repository line (monospace 12 px white 40%, repo and " | meta"),
  - title as a 30 px bold heading,
  - a rounded, bordered 16:9 image box (or thumb text),
  - the description (relaxed, white 70%),
  - chips (highlight first),
  - a horizontal rule,
  - the project's links as rounded-full outline pills (12 px medium), each label followed by a "↗" arrow. On hover the border and text turn emerald. They open in a new tab.

### 11.4 Tab behaviour

- The window starts with one tab, "Portfolio", on the home page.
- **Clicking a project card:**
  - if some tab already shows that project, switch to that tab,
  - otherwise open a **new tab** labelled with the project title and make it active.
- **Back:** returns the **current** tab to the home page and relabels it "Portfolio". There is no deeper history.
- **New tab (+):** adds a home tab and activates it.
- **Closing a tab:**
  - if it is the only tab, the whole Browser window closes,
  - otherwise the tab is removed. If it was active, the tab now at the same position (or the last one) becomes active.
- Tabs must be keyboard-operable: focusable, with Enter or Space to activate (see section 24).

---

## 12. Folder app

**Windows:** "Projects" and "Certifications", each 700 × 450.

### 12.1 Layout

- A scrolling grid with 16 px padding, auto-filling columns of at least 100 px, 8 px gaps.
- A footer status bar (white 6% top border, white 3% background, 8 × 16 px padding) shows "N item" or "N items" in monospace 12 px white 40%.

### 12.2 File tiles

- Each tile is a button with 12 px padding and 8 px radius, with a white 4% background on hover.
- **Graphic:** a 56 px rounded square (white 3%, white 6% on hover) containing a 32 px document glyph (white 50%, white 70% on hover).
- **Type badge:** "MD" in tiny bold uppercase monospace on a white 20% chip, overlapping the graphic's bottom-right corner.
- **Name:** monospace 12 px white 70% (90% on hover), truncated, with the full name in a tooltip.
- **Opening:** double-click (two clicks within 300 ms), or Enter or Space when focused, opens the file in the Document viewer. The window title is the file name.

### 12.3 Contents

- **Projects:** `n8n-workflows.md`, `browser-use.md`, `obs-websocket-proxy.md`, `pythonic-schwab-api.md`, `label-printing.md`, `streamdrop.md`, in that order. Each opens `/readmes/<slug>.md`.
- **Certifications:** `audit-compliance.md`, `security-it.md`, `quality-process.md`, `education.md`, in that order.

### 12.4 Sub-folders and empty state

- **Sub-folders** (supported, but no folder currently has any):
  - a sub-folder tile shows a folder glyph instead of a document, and opens by double-click or Enter,
  - inside a sub-folder, a breadcrumb bar appears at the top with a "Back" button (chevron and text) and the path segments separated by "/".
- **Empty state:** a large faint folder glyph in a rounded box, with a short "this folder is empty" line and "0 items" beneath. Write the line fresh.

---

## 13. Document (Markdown) viewer

**Window:** 900 × 650, titled with the document's display name.

### 13.1 Loading and error states

- **Loading:** a spinning loader icon with a soft pinging halo, above a short "loading document" line (monospace 14 px white 40%). Write fresh.
- **Error:** a red-tinted rounded panel with a red alert icon, a short "file not found" style heading (monospace 14 px white 70%) and a smaller detail line (white 30%) with the reason. Write the copy fresh. Show it when:
  - no file was given,
  - the source is not allowed,
  - the fetch fails (include the HTTP status in the detail).

### 13.2 Allowed sources (keep this safety behaviour)

- **Documents** may only be loaded from:
  - relative or same-origin URLs,
  - https URLs on `raw.githubusercontent.com` or `gist.githubusercontent.com`.
  - Reject path-traversal patterns (`../`, encoded variants), non-https absolute URLs, and the `javascript:`, `vbscript:`, `data:`, `file:` and `ftp:` schemes.
  - In practice the site only loads its own `/readmes/*.md` files.
- **Images inside documents** may only be:
  - relative or same-origin,
  - or `data:image/*` URIs.
  - Anything else (external, http, other schemes) renders as a placeholder box instead: a faint dashed-looking rounded panel with a crossed-out image icon, a short "image blocked" line and the alt text.

### 13.3 Rendering

- GitHub-flavoured Markdown, including tables.
- Layout: a centred column, max 768 px, 32 px side padding, 48 px top padding, 80 px bottom padding.
- A 32 px dark fade sits at the top of the scroll area and a 48 px fade at the bottom. Content scrolls beneath them.
- **Typography:**

| Element | Style |
|---|---|
| H1 | 32 px bold white, tight leading, 24 px bottom margin |
| H2 | 20 px semibold white, 48 px top margin, a white 8% bottom border with 12 px padding |
| H3 | 18 px medium, white 95% |
| H4 | 16 px medium, white 90% |
| Paragraph | 15 px, line height 1.75, white 70%, 20 px bottom margin |
| Bold | white 90% semibold |
| Italic | white 75% |
| Link | blue accent `#3b82f6`, underline at 30% opacity offset 3 px, brighter on hover; **always opens in a new tab** |
| Unordered list | items prefixed by a "•" in white 30%; 8 px between items |
| Ordered list | decimal markers in white 40% |
| Inline code | 13 px monospace chip, white 8% background, 6 px radius |
| Code block | black 50% panel, white 6% border, 8 px radius, 16 px padding, horizontal scroll |
| Blockquote | 3 px blue (50%) left border, faint blue background, italic text |
| Horizontal rule | 1 px white 8%, 40 px vertical margin |
| Image | max full width, 12 px radius, deep shadow, 24 px vertical margin, lazy-loaded |
| Table | wrapped in a rounded bordered box that scrolls horizontally; header row white 3% background with 12 px uppercase letter-spaced white 60% cells; body cells 14 px white 70%; row hover white 2% |

---

## 14. Settings app

**Window:** 680 × 480; edge-to-edge on mobile.

### 14.1 Panels and navigation

**Panels, in this order:**

| Panel | One-line description (used in the mobile list; write fresh, about 4–5 words) |
|---|---|
| About | system information and version |
| Wallpaper | change your background |
| Dock | position, size, behaviour |
| Icons | desktop icon colours |
| Terminal | font colour and appearance |

- **Desktop:** a 192 px sidebar (white 5% background with blur, white 10% right border). It lists the five panels as rows with a 16 px icon and a 14 px label. The active row has a white 15% background and white text; others are white 60%. The current panel is marked as current for assistive technology. The selected panel shows on the right with 24 px padding.
- **Mobile:**
  - The window first shows a **list** of five large cards. Each card is 16 px radius, white 5% (10% on hover), and contains: a 48 px grey rounded icon tile, the label (16 px semibold), the description (13 px white 50%) and a right chevron. Cards scale to 0.98 when pressed.
  - Tapping a card shows that panel with a 48 px header: a back button (chevron and the word "Settings") on the left and the panel title centred.
- **Deep links:** Settings can be opened directly on a panel: Wallpaper from the desktop menu, Icons from the icon-colour menu. On mobile a deep link goes straight to the panel view. Otherwise Settings opens on About (desktop) or the list (mobile).

### 14.2 About panel

- Vertically centred.
- A 96 px rounded tile with a subtle white gradient and a white 10% ring, containing the monogram "DA" (24 px bold).
- The OS name in monospace 18 px below it.
- A bordered table, max 320 px wide, with hairline rows:
  - Name: vidashbyOS
  - Version: 1.0.0
  - Uptime: seconds since page load, formatted as "Xd Xh Xm Xs". Leading zero units are omitted; seconds always show. Updates every second.
  - Kernel: from Appendix A.
- Labels are 14 px white 50%; values are monospace 14 px white.

### 14.3 Wallpaper panel

- **Header:** a heading and a one-line subtitle. Write fresh. The wording differs slightly between desktop ("desktop wallpaper") and mobile ("mobile wallpaper", "portrait background").
- **Grid of the 9 wallpapers:**
  - desktop: 2 columns (3 on small screens and up), 16:9 thumbnails,
  - mobile: 3 columns of 9:16 thumbnails,
  - rounded 8 px, minimum 44 × 44 px targets,
  - thumbnails show the dominant-colour placeholder while loading.
- **Hover:** a white 30% ring and the image zooms to 1.05.
- **Name overlay:** a gradient at the bottom with the wallpaper name. It appears on hover or focus, and stays while selected.
- **Selected state:** a blue `#3b82f6` ring and a 20 px blue circular badge with a white check at the top-right. The button is marked pressed and its accessible name includes "(selected)".
- Clicking applies the wallpaper **immediately**, persists it and fires notification 6.

### 14.4 Shared colour palette (used by the Icons and Terminal panels)

| Name | RGB |
|---|---|
| White | 255, 255, 255 |
| Red | 239, 68, 68 |
| Orange | 251, 146, 60 |
| Amber | 251, 191, 36 |
| Green | 74, 222, 128 |
| Teal | 45, 212, 191 |
| Blue | 59, 130, 246 |
| Purple | 168, 85, 247 |
| Pink | 244, 114, 182 |
| Gray | 156, 163, 175 |

Defaults: icon colour **Blue**; terminal text colour **White**.

### 14.5 Dock panel

- Heading "Dock" and a one-line subtitle (write fresh).
- **Position:** a radio group of three cards (Left, Bottom, Right).
  - Each card has a 64 × 48 px miniature "screen" preview with a small bar drawn on the matching side, and its label below.
  - Selected: a blue border and blue bar on a white 10% background. Otherwise white 20% border, white 40% bar.
  - The radio inputs are visually hidden but keyboard-operable, with a blue focus ring on the card.
- **Size:** a segmented control (Small / Medium / Large) in a white 5% track. The selected segment is white 15% with white text.
- **Magnification:** a label with a one-line hint (write fresh), and a 44 × 24 px toggle switch (blue when on, white 20% when off) with a sliding white knob.
- Every change applies live, persists, and fires notification 5.

### 14.6 Icons panel

- Heading and one-line hint (write fresh).
- A 5-column grid of the 10 colours. Each option is a rounded card containing a small dark box with a document glyph in that colour, and the colour name below. The active option has a white 15% background and a white 30% ring.
- **Preview:** a dark box showing a folder icon labelled "Projects", and a "selected" file icon whose label has the colour-tinted background (with a sample file name; write fresh).
- Changes apply live to desktop icons and dock icons, and persist.

### 14.7 Terminal panel

- Heading and one-line hint (write fresh).
- A 5-column grid of the 10 colours. Each option shows ">_" in monospace in that colour in a small dark box, with the name below.
- **Live preview** (dark box, monospace 14 px) in the chosen colour at the same opacities as the real terminal:
  - the banner's two lines,
  - a prompt line with the command `ls projects`,
  - an output line listing a few project file names.
- Changes apply live to any open terminal and persist.

---

## 15. Terminal app

**Window:** 780 × 520; edge-to-edge on mobile. The background is the window's glass (transparent). All text uses the chosen terminal colour at the opacities below. Errors are red (about `#f87171`).

### 15.1 Layout

- **Scrollback area:** 16 px padding, scrolls, thin scrollbar on desktop and hidden on mobile. It contains:
  - **Banner** (always at the top, even after clearing). Two lines in monospace 14 px. Line 1 at 80%: welcomes the visitor to the OS terminal by name with version "v1.0.0". Line 2 at 40%: invites typing the help command, or the about command to start. Write fresh, one short sentence each.
  - **History lines**, monospace 14 px, preserving whitespace and wrapping long words:
    - command echo: a "❯ " prompt mark at 50% followed by the command at 90%,
    - normal output at 70%,
    - error output in red.
- **Prompt bar** (white 5% top border, 16 px side padding, 12 px top and 16–20 px bottom padding):
  - **Desktop:** a powerline-style prompt.
    - Segment 1 (white 15% background, 24 px tall): a folder icon and the current directory, shown as `~` for root or `~/projects`, `~/about` and so on. It ends in a right-pointing arrow shape.
    - Segment 2 (white 10%): a branch icon and the fixed text `git:(main)`, also ending in an arrow.
    - Then, 16 px later, a "❯" mark at 60% and the input.
  - **Mobile:** a simplified prompt of "~ ❯" followed by the input. It should show the real current directory (see section 24).
  - **Input:** single-line, monospace, 16 px on mobile (avoids iOS zoom) and 14 px on desktop. Text at 90% of the terminal colour with a caret in the full colour. No spell-check, auto-complete or auto-capitalise.
- The input is focused when the terminal opens. Clicking anywhere in the terminal focuses it. Typing any printable character while focus is elsewhere in the terminal focuses the input and inserts that character.

### 15.2 Keys

| Key | Effect |
|---|---|
| Enter | Run the input. On mobile, also blur the input to close the on-screen keyboard. Empty or whitespace-only input does nothing. |
| Tab | Auto-complete (section 15.4). |
| Up arrow / Down arrow | Step back and forward through previously run commands in this terminal. The in-progress input is saved when you start stepping back and restored when you step forward past the newest command. |
| Ctrl+L / Cmd+L | Clear the **current input line** (not the screen). |

### 15.3 General command rules

- Input is split on whitespace. The first word is the command (case-insensitive). The rest are arguments.
- Each run appends the command echo, then its output lines.
- An **unknown command** produces one red error line saying the command was not found, followed by the full input text. Write fresh, in the style of a Unix shell.
- Error messages from known commands (bad path and so on) print as normal output, not red.
- Output scrolls to the bottom automatically on new lines, on focus, and when the mobile keyboard opens or resizes the visual viewport.
- The terminal's state (scrollback, history, current directory) lasts only while its window exists. Closing it discards everything. Minimising keeps it.

### 15.4 Auto-complete (Tab)

- **First word, with no trailing space:** if exactly one **visible** (non-hidden) command starts with the typed text, replace the input with that command followed by a space. Otherwise do nothing.
- **Later words:** complete the last word as a path, relative to the current directory or to the directory part typed before the last "/". If exactly one entry matches, insert it, adding "/" for directories. Otherwise do nothing.

### 15.5 Virtual filesystem (read-only, built from Appendix A content)

Root entries are listed in this order:

```
/
├── projects/
│   ├── n8n-workflows.md
│   ├── browser-use.md
│   ├── obs-websocket-proxy.md
│   ├── pythonic-schwab-api.md
│   ├── label-printing.md
│   └── streamdrop.md
├── repos/
│   ├── security.txt
│   ├── finance.txt
│   ├── automation.txt
│   ├── hardware.txt
│   └── tools.txt
├── certifications/
│   ├── audit-compliance.txt
│   ├── security-it.txt
│   ├── quality-process.txt
│   └── education.txt
├── experience/
│   └── timeline.txt
└── about/
    ├── about.txt
    ├── skills.txt
    ├── contact.txt
    └── communities.txt
```

**File contents.** Build these from Appendix A data, line by line, in these formats:

- **`projects/<slug>.md`**, one per featured project:
  1. title
  2. repo path, plus " | " and repo metadata if present
  3. blank line
  4. description
  5. blank line
  6. `Highlight: <highlight>` (only if the project has one)
  7. `Stack: ` followed by the tags joined with " | "
  8. one line per link: `<label>: <url>`
- **`repos/<category>.txt`**, one per category except "All", in category order:
  1. the category label
  2. blank line
  3. then for each repository in that category, in index order, three lines: `<name>  (<meta>)` (two spaces before the parenthesis), then two spaces and the description, then two spaces and the URL.
- **`certifications/<group>.txt`:**
  1. the group label
  2. blank line
  3. then per certification: the name, then two spaces and `<issuer> | <dates>`.
- **`certifications/education.txt`:**
  1. the word "Education"
  2. blank line
  3. then per entry: the name, then two spaces and `<school> | <dates>`.
- **`experience/timeline.txt`**, per experience entry in order, with a blank line between entries and none after the last:
  1. the date range left-padded into a 20-character column, a space, then `<role> @ <org>`
  2. 20 spaces, a space, then the description.
- **`about/about.txt`:**
  1. the lede
  2. blank line
  3. then one line per highlight: `* <title>: <detail>`.
- **`about/skills.txt`:** one line per skill group: `<group label>: ` followed by the skills joined with ", ".
- **`about/contact.txt`:** six lines with values aligned in a column: Email, Phone, Location, GitHub (URL), LinkedIn (URL), n8n (URL). The labels are followed by a colon and padded so the values line up (for example "Email:" plus four spaces).
- **`about/communities.txt`:** per community: `<name> (<badge>)`, then two spaces and the description, then two spaces and the URL.

### 15.6 Visible commands

These are listed by `help`, in this order. Descriptions are one short phrase each; write fresh.

| Command | Behaviour |
|---|---|
| `help` | Prints a header line, a blank line, one line per visible command (two-space indent, the name padded to a 12-character column, then its description), a blank line and a closing hint line. Write the header and hint fresh. |
| `clear` | Clears the scrollback **and** the recallable command history. The banner remains. Nothing is echoed. |
| `whoami` | Prints `guest@vidashby`. |
| `ls [path]` | Lists a directory (default: current) one entry per line, in stored order. Directories show as `drwxr-xr-x  name/`, files as `-rw-r--r--  name`. If the path is a file, prints the argument as given. If it does not exist, prints a Unix-style "cannot access … no such file or directory" message. An empty directory prints "(empty)". |
| `cd [path]` | Changes directory. No argument, `/` or `~` goes to root. Supports absolute and relative paths, `.` and `..` (`..` at root stays at root). Errors: "no such file or directory: <arg>" or "not a directory: <arg>" (Unix shell style). Prints nothing on success. The prompt updates. |
| `cat <file>` | Prints the file's lines. Errors (Unix style): missing operand; no such file or directory; is a directory. |
| `tree` | Ignores arguments. Prints "." then the tree of the **current** directory using box-drawing connectors (├──, └──, │ and spaces for indentation). Directories have a trailing "/". |
| `echo [text…]` | Prints the arguments joined by single spaces (an empty line if none). |
| `date` | Prints the browser's full current date and time string. |
| `exit` | Closes the Terminal window. Nothing is printed. |
| `games` | Lists the available games with their controls, then a hint to type a game's name. Write fresh. In the new build, list only games that exist (Snake), or Snake plus any new original game. |
| `about` | Prints: `<name> - <title>`; `> <tagline>`; blank line; the lede; blank line; a one-line hint suggesting a few example commands, such as listing projects, reading a certification file and running `contact`. Write the hint fresh. |
| `contact` | Prints `about/contact.txt`. |
| `resume` | Prints `experience/timeline.txt`. |
| `fortune` | Prints one random line from a list of about 18 short programming quotes and jokes. **Write or curate your own list**; do not copy the original's. |
| `neofetch` | Prints a "system info" block: a 5-line ASCII-art "DA" monogram on the left, and on the right, aligned, `guest@vidashby`, a horizontal rule line, then fields for OS (name and version), Kernel, Shell (a made-up shell name), User (owner name), Location (owner location), Uptime (a phrase meaning "since page load"), Theme (a word describing the glass look) and one quality-engineering joke field about a defect target. Draw your own ASCII art and write the field values fresh, except OS, kernel, user and location, which come from Appendix A. |

### 15.7 Hidden commands

These are not listed by `help` and not tab-completed. Running any of the first group also fires notification 8 (once ever).

| Command | Behaviour (write all output text fresh unless noted) |
|---|---|
| `mkdir …` | Refuses with a cheeky "permission denied" one-liner. |
| `sudo …` | The same refusal. |
| `rm …` | If any argument is a flag containing "r" or "f", prints a terse "operation blocked" line. Otherwise prints the same permission refusal. |
| `git status` | Prints the standard "nothing to commit, working tree clean" style line. Any other subcommand prints a Unix-style "'<sub>' is not a git command" line. |
| `coffee` | Prints a single hot-beverage emoji. |
| `cowsay [message]` | Prints an ASCII cow with a speech bubble containing the message (a default short "moo" message if none). The bubble's top and bottom borders are as wide as the message plus 2. Draw your own cow. |
| `rev <text>` | Prints the text reversed character by character. With no text, prints a one-line usage hint. |
| `apt moo` | Prints a small ASCII cow easter egg with a quoted tagline about mooing (a nod to the real `apt moo`; draw your own). `apt install …` prints an apt-style lock-file permission error. Any other subcommand prints "command not recognised". |
| `ping [host]` | Prints a fake ping session (default host "localhost"): a header line, three reply lines from the loopback address with small sub-millisecond times, a blank line, a statistics header naming the host, and a "3 packets transmitted, 3 received, 0% loss" summary. |

These hidden commands launch overlays instead of printing. They do **not** fire notification 8, and nothing is echoed:

| Command | Behaviour |
|---|---|
| `sl` | A steam-locomotive animation (section 15.8). |
| `snake` | The Snake game (section 15.9). |
| `tetris` | **Out of scope: will not be rebuilt.** In the new build, treat as unknown or print a short "not installed" line. |
| `2048` | **Out of scope: will not be rebuilt.** Same as `tetris`. |

### 15.8 `sl` animation

- A black 80% overlay covers the terminal content area.
- A multi-line ASCII steam locomotive (about 10 lines, small 10 px monospace, in the terminal colour) with a puff of smoke above it (in white 40%) travels from just off the right edge to past the left edge over **3 s**. Its horizontal position goes from 100% to −60% of the width, updated about every 50 ms. The smoke cycles through 3 frames.
- Draw your own train and smoke.
- When the train has passed, the overlay disappears, the terminal prints a short joke line asking if you meant `ls` (write fresh), the input is cleared and focused.

### 15.9 Snake game (behavioural spec)

- **Overlay:** black 80% over the terminal content, centred content, monospace 12 px in the terminal colour (90%).
- **Header line** (50%): the current score and a reminder of the controls (WASD or arrows to move, Q to quit).
- **Board:** 30 columns × 20 rows of text characters, drawn with a `+` / `-` / `|` border. The snake head is `@`, body segments are `o`, the food is `*`, and empty cells are spaces.
- **Start:** the snake is 3 segments long horizontally near the centre (head at column 15, row 10), moving right. The food is 5 cells ahead of the head on the same row.
- **Movement:** one step every **120 ms**.
- **Controls:** arrow keys or W/A/S/D change direction. Reversing directly into the opposite direction is not allowed. Guard against two quick key presses within one tick causing a reversal (see section 24).
- **Eating:** moving onto the food adds 1 to the score, grows the snake by one, and places new food on a random empty cell.
- **Death:** hitting a wall or the snake's own body ends the game. A red line appears under the board giving the final score and telling the player to press Q or Esc to exit.
- **Quitting:** Q or Esc quits at any time, mid-game or after game over. The overlay closes, the terminal prints a "game over, final score N" line (write fresh), and the input is cleared and focused.
- Arrow and WASD keys must not be typed into the terminal input while the game runs.

---

## 16. Routes, URLs and deep links

### 16.1 Routes

Every route serves the full OS. The route only decides which window (if any) is open initially, plus the page metadata (section 17).

| Path | Initial window |
|---|---|
| `/` | none (the About window auto-opens after a first-session boot) |
| `/about` | About |
| `/resume` | Document viewer: résumé, titled "Résumé" |
| `/projects` | Projects folder |
| `/certifications` | Certifications folder |
| `/projects/<slug>` for `n8n-workflows`, `browser-use`, `obs-websocket-proxy`, `pythonic-schwab-api`, `label-printing`, `streamdrop` | Document viewer: that project's document, titled `<slug>.md` |
| `/certifications/<slug>` for `audit-compliance`, `security-it`, `quality-process`, `education` | Document viewer: that document, titled `<slug>.md` |

### 16.2 Other static files served

| Path | Content |
|---|---|
| `/readmes/<slug>.md` and `/readmes/resume.md` | Raw Markdown documents (Appendix B) |
| `/assets/...` | Images (Appendix C) |
| `/manifest.json` | Web app manifest (section 17.5) |
| `/robots.txt`, `/sitemap.xml` | Section 17.6 |
| `/favicon.ico` | Favicon |
| `/sales.html` | The owner's standalone file, copied byte-for-byte (Appendix C.4). It is not part of the OS. |

### 16.3 Deep-link and navigation rules

- On a deep link, the boot and welcome sequence still runs normally on a first-session visit. The target window is already open when the desktop appears, and the automatic About window is **suppressed** because a window is already open.
- Path matching ignores case and a trailing slash.
- Unknown slugs or paths show a 404. It is acceptable (and nicer) for the static 404 page to be the same OS shell with no window open.
- **Opening and closing windows does not change the address bar** and does not add browser history entries. The URL reflects only the page the visitor landed on. The new build may keep this or, optionally, update the URL with history replacement without reloading. If it does, the Back button must still behave sensibly.
- Terminal, Settings and Browser have no routes of their own.
- The original code contains an unused mapping for legacy query-string URLs (`?app=…&file=…`). It is not active. It is not required.

---

## 17. SEO, metadata and crawler content

### 17.1 Document head

**Every page has:**
- language English,
- colour scheme dark,
- a viewport that disables user zoom (maximum scale 1, not user-scalable) and resizes content when the on-screen keyboard appears. Consider allowing zoom for accessibility; this is an owner decision.
- favicon (`.ico` plus a 96 × 96 PNG), Apple touch icon (180 × 180), web manifest link.

**Per page:**
- title, description,
- canonical URL: `https://vidashby.com` plus the path, with no trailing slash, and the root without a path,
- Open Graph tags: type website, locale en_US, title, description, URL, site name, image 1200 × 630 with alt text,
- Twitter "summary_large_image" card with title, description and image.

**Default and home page:**
- title: `David Ashby | Quality, Security & Automation Engineer`
- description: the SEO description in Appendix A.
- The home page's Open Graph site name and image alt use "David Ashby". Route pages use the site name "vidashbyOS" and alt `<title> - vidashbyOS`. Unify on "vidashbyOS" if you like.

**Per-route titles and descriptions:**
- Titles are used as-is, with no site suffix in the HTML title.
- Open Graph and Twitter titles get the suffix " | vidashbyOS".
- The exact strings are in Appendix A, SEO.

### 17.2 Structured data (JSON-LD) on every page

1. **ProfilePage**
   - identifier: site URL plus `#profilepage`
   - name: "David Ashby | Quality, Security & Automation Engineer"
   - description: the SEO description
   - URL: the site URL
   - main entity: the Person below.
2. **Person**
   - identifier: site URL plus `#person`
   - name, given name, family name, job title, description (the SEO description), URL
   - image: the absolute URL of the Open Graph image
   - same-as links: the GitHub, LinkedIn and n8n URLs
   - works for: Organization "Quality Electrical Systems"
   - alumni of: Educational Organizations "Brigham Young University-Idaho" and "BYU Marriott School of Business"
   - knows about: every skill in every skill group, flattened, in order.
3. **WebSite**
   - identifier: site URL plus `#website`
   - name: "vidashbyOS"
   - description: the SEO description
   - URL: the site URL
   - publisher: a reference to the Person.

(The original also had an unused "SoftwareApplication" schema for projects. It is not required.)

### 17.3 Visually hidden crawler content

This content is in the initial HTML of every page. It is hidden visually using the standard screen-reader-only technique. Keep it accurate.

1. **Site index navigation** (labelled as a site index): a heading and a list of links to every canonical path (the 15 in section 17.6), as absolute URLs.
   - Labels: "Homepage", "About", "Résumé", "Projects", "Certifications".
   - Other paths use their last segment with hyphens replaced by spaces (for example "n8n workflows").
2. **Identity card** (labelled as about the author), marked up as a Person with microdata:
   - an H1 "David Ashby - Quality, Security & Automation Engineer". This H1 is included on `/`, `/about`, `/projects` and `/certifications`, and **omitted** on document pages, which have their own H1,
   - given and family name; job title; the SEO description; the location as an address locality; the email as a mailto link,
   - a list of social links, each reading "<Platform>: <url>" with rel "me",
   - "Works at: Quality Electrical Systems as Quality Engineer",
   - one "Alumnus of: <school>" line per school,
   - "Expertise: " followed by all skills, comma-separated,
   - the canonical site URL as a link.
3. **Document projection:** on every document route (`/resume`, `/projects/<slug>`, `/certifications/<slug>`), an article with an H1 of the window title followed by the full document rendered as HTML.
4. **Résumé semantic block** (on `/resume` only): an article marked up as a Person, with:
   - header: the name as H1 and the title,
   - "Professional Summary": the summary paragraph,
   - "Technical Skills": a definition list of category → skills,
   - "Featured Projects": one H3 per project, with its bullet items,
   - "Professional Experience": one H3 per role ("<role> | <org>"), with its bullet items.
   - All of this is taken from the résumé document in Appendix B.

### 17.4 Images

- The Open Graph image is 1200 × 630.
- The original's shows the headline welcoming visitors to vidashbyOS, then "David Ashby · Quality, Security & Automation Engineer", then the tagline with a ">" prefix in green monospace, and "vidashby.com" at the bottom, over a dark blue abstract background.
- **Make a new image** with the owner's text on an original background.

### 17.5 Web manifest

- name: "David Ashby | vidashbyOS"
- short name: "vidashbyOS"
- description: "Quality, Security & Automation Engineer Portfolio"
- start URL: `/`
- display: standalone
- background and theme colour: `#0a0a0a`
- icons: 192 px and 512 px PNGs, each listed both as "maskable" and "any".

### 17.6 robots.txt and sitemap.xml

- **robots.txt:** allow all user agents on `/`, and point to `https://vidashby.com/sitemap.xml`.
- **sitemap.xml:** these 15 URLs, all under `https://vidashby.com`:
  - `/`
  - `/about`, `/resume`, `/projects`, `/certifications`
  - the 6 project document paths
  - the 4 certification document paths
  - Settings: change frequency monthly; priority 1.0 for the root and 0.7 for the rest; last-modified set to the deploy date.

---

## 18. Persistence

| What | Where | Lifetime |
|---|---|---|
| Wallpaper choice, dock position, dock size, magnification on/off, terminal colour, icon colour | local storage (one entry) | permanent |
| Set of notification kinds already shown | local storage (one entry) | permanent |
| "Booted this session" flag | session storage | until the tab or browser session ends |

- **Choose your own storage key names.** Do not reuse the original's.
- Not persisted: open windows, their positions and sizes, terminal history, About tab, Browser tabs. A reload starts with only the route's window (or none).
- Until saved preferences have loaded, the UI renders with defaults (bottom dock, medium size, magnification on, blue icons, white terminal, default wallpaper). Avoid a visible flash where possible.
- If storage is unavailable (for example in private browsing), everything still works; it just is not remembered.

---

## 19. Responsive / mobile behaviour

Mobile means viewport width under 768 px. This is re-evaluated live on resize.

- **Windows:**
  - About, Terminal, Settings and Browser fill the full viewport width, from the top down to 80 px above the bottom (leaving room for the dock). Only their top corners are rounded (12 px). They have no side or bottom border and no shadow, and they cannot be dragged.
  - Folder and Document viewer windows are at most (viewport width − 16) wide and at most (viewport height − 96) tall, centred horizontally, 8 px from the top. They can be dragged within an 8 px side margin and above the dock area.
  - There are no resize handles on mobile.
- **Dock:** no magnification, tighter spacing (section 6), faster entrance.
- **Desktop icons:** cannot be dragged (tap to select, double-tap to open).
- **Notifications:** top-centre, swipe up to dismiss (section 8).
- **Settings:** list-then-detail navigation (section 14.1).
- **About:** profile card on top, horizontal; action buttons become an icon row.
- **Terminal:** simplified prompt; 16 px input; Enter closes the keyboard; output scrolls to the bottom when the keyboard opens.
- **Wallpaper picker:** 3 columns of portrait thumbnails.
- **Touch:** window buttons get 40 px hit areas on coarse pointers. Buttons and links aim for at least 44 px targets.
- **Page:** no page scroll or overscroll; the viewport is the full dynamic height (accounting for mobile browser bars).

---

## 20. Reduced-motion behaviour

When the visitor prefers reduced motion (tracked live):

- Boot: the start delay and progress duration become about 50 ms each; the logo does not pulse; fades take about 50 ms.
- Welcome: no spring (quick 100 ms appearance); the subline has no delay; it shows for 1.25 s instead of 2.5 s; exit takes about 50 ms; the About window opens with no extra delay.
- Desktop, dock and window-layer entrances become near-instant linear fades (about 50 ms).
- Windows: no scale on open, close or minimise.
- Window buttons: no press-scale.
- Desktop-icon snap-back: instant.
- Notifications: fade only, no slides.
- Modal and lock screen: 100 ms fades instead of springs.

---

## 21. Accessibility

Required semantics (all names below are "in meaning"; write your own wording):

- **Boot screen:** a status region with screen-reader-only progress text.
- **Welcome overlay:** a polite status region.
- **Desktop:** a labelled region.
  - Icons are focusable controls named "open <label> folder" or "open <label> file", exposing a pressed/selected state.
  - The selection rectangle is decorative.
- **Dock:** a navigation landmark ("application dock") containing a toolbar ("application shortcuts"). Each item is named "open <App>". Keyboard navigation as in section 6.5, moving **real** focus.
- **Windows:** each window is a non-modal dialog named "<title> window". The window buttons are a labelled group ("window controls").
- **About:** a proper tab list with tab panels; external links with descriptive names; the repository filter as a labelled group of toggle buttons.
- **Settings:** the current section is marked as current; wallpaper options are toggle buttons with names including selection; dock options are real radio groups and a checkbox (visually hidden inputs with visible focus rings).
- **Terminal:** the container is an application region; the scrollback is a polite live log; the input is labelled as terminal input.
- **Notifications:** a labelled region; each notification is announced politely; the close button is labelled.
- **About This System:** a modal dialog labelled by its heading, closable with Escape. Trap focus while open and return focus afterwards (an improvement on the original).
- **Context menus:** close on Escape. Make items reachable by keyboard (arrow keys) as an improvement.
- **Lock screen:** a single focusable control named as unlocking; Enter or Space unlocks.
- **Contrast:** much of the secondary text is white at 30–50% on dark glass. Keep body text at 60% or more where practical.

---

## 22. Static hosting notes

The original is already exported as static files, but several things are produced by a framework build step. For each, here is a static way to get the same observable result.

| Original build/server feature | Observable result | Static equivalent |
|---|---|---|
| Per-route HTML generated at build time (15 routes) with route-specific titles, meta, canonical links and an initial open window | Each URL has its own HTML with correct meta and the right window open on load | Ship one HTML file per route (for example `about/index.html`, `projects/n8n-workflows/index.html`). Each has the same shell plus its own head tags, a small marker telling the script which window to open, and the hidden crawler content. These can be hand-written, generated once by a tiny script, or generated in CI. A single-page fallback (404 redirect trick) is **not** sufficient, because crawlers would not see per-route meta. |
| Markdown documents read from disk at build time and embedded in the page (hidden projection, and pre-filled into the viewer so it does not fetch) | Document routes contain the document text in the initial HTML, and the viewer shows the content without a loading flash | Pre-render each document to HTML once and inline it into its route's HTML. Elsewhere the viewer fetches `/readmes/*.md` at runtime and renders it client-side with a small GFM-capable Markdown renderer. |
| Résumé parsed at build time into semantic HTML | Hidden semantic résumé block on `/resume` | Write that block once by hand from Appendix B, or generate it with the same script. |
| Sitemap and robots generated at build time | `/sitemap.xml`, `/robots.txt` | Commit both files. The sitemap's last-modified date can be updated by hand or by CI. |
| Fonts downloaded and self-hosted at build time | Consistent fonts with no third-party request | Commit the font files (open-licensed) with `@font-face`, or use system font stacks. |
| Image optimisation | (disabled in the original; images served as-is) | Serve images as-is. Consider pre-compressing the large wallpapers (WebP or AVIF plus JPEG) and making smaller thumbnails for the Settings grid. |
| Clean URLs | `/about` serves the About page | GitHub Pages serves `about/index.html` at `/about/` and redirects `/about` → `/about/`. Cloudflare Pages and Workers static assets serve it directly. Canonical URLs in meta stay without the trailing slash. Make sure path matching ignores the trailing slash. |
| Custom domain | Site at `vidashby.com` | For GitHub Pages, commit a `CNAME` file containing `vidashby.com`. For Cloudflare, configure the domain in the dashboard. |
| Deployment workflow | The original builds with Node in a GitHub Actions workflow and uploads the output | With plain static files, either deploy the repository root (or a `site/` folder) directly, or use a minimal Pages workflow that only uploads files. A Cloudflare Worker, if used, should only serve static assets, with no logic beyond optional trailing-slash handling. |

Server-only dependencies exist in the original's dependency list (a key-value database client, a transactional email SDK, form and validation libraries). They are **unused** and are evidence of template features (contact form, embedded iframes) that this site does not have. Nothing in the visible product needs a server.

---

## 23. Analytics (out of scope)

The original calls an analytics "track event" function in many places, but the analytics script is not loaded in the static deployment, so in practice nothing is sent. That matches the privacy policy's claim of no analytics. For the record, it tracked:

- boot completed (boot duration),
- window opened (which app, and how: dock, desktop icon, context menu, in-app, system),
- window closed (how long it was open),
- About tab switched (from, to),
- profile link clicked (platform),
- file opened (file slug, type),
- terminal command run (the command name if on a fixed list, otherwise "unknown"),
- settings changed (category and key),
- desktop context menu opened.

**Out of scope: do not implement any analytics.**

---

## 24. Known defects in the original, and the intended behaviour

Build the intended behaviour, not the defect.

1. **Re-opening a single-instance window with new content.**
   - Observed: if the Document viewer is already open (even minimised) and the visitor opens a different document, the existing window comes to the front still showing the **old** document. Likewise, if Settings is open and "Change wallpaper" or "More in settings" is chosen, Settings comes forward on whatever panel it was on.
   - Intended: the window comes to the front **and** switches to the newly requested document or panel. Its title updates.
2. **First-visit notification order.**
   - Observed: the "first app opened" notification can appear before the "welcome" notification, because About auto-opens about 1.4 s after boot while welcome waits 1.5 s.
   - Intended: welcome first.
3. **Terminal directory after reopening.**
   - Observed: the current directory survives closing and reopening the Terminal while the prompt shows `~`.
   - Intended: a new Terminal window always starts at root. The mobile prompt should show the real directory, not a fixed `~`.
4. **History recall escaping.**
   - Observed: recalled commands containing `<`, `>` or `&` show HTML entities (for example `&lt;`).
   - Intended: show the exact text typed.
5. **Keyboard access.**
   - Browser tabs are not activatable by keyboard. The dock's arrow keys move only a visual ring, not real focus.
   - Intended: full keyboard operation, as in sections 11.4 and 6.5.
6. **Refresh discards app state.**
   - Observed: the desktop menu's Refresh replays animations but also resets every open window's inner state (terminal scrollback, Browser tabs, About tab).
   - Intended: either replay only the entrance animations and preserve app state, or accept the reset. Preserving is preferred.
7. **Snake reversal.** Two direction keys within one 120 ms tick can turn the snake back into itself. Queue or validate turns per tick.
8. **Deep-link window placement.** Deep-linked windows are positioned for an assumed 1440 × 900 viewport. Compute from the real viewport.
9. **Mismatched documentation.** The original's handoff notes mention a `matrix` easter egg that does not exist. Do not add one unless desired.
10. **Unused assets.** Two owner project images are unused (Appendix C).
11. **Inconsistent Open Graph site name.** Home uses "David Ashby"; other routes use "vidashbyOS" (section 17.1).

---

## 25. Acceptance checklist

### Boot and welcome
- [ ] Fresh session: black screen with "DA" tile and empty bar, then the bar fills over about 2.5 s while the tile pulses.
- [ ] The welcome headline springs in, the ">"-prefixed tagline fades up, and the bottom hint appears. Only the wallpaper is visible behind it.
- [ ] The welcome auto-dismisses after about 2.5 s, or immediately on click, with a blur-fade.
- [ ] Icons, dock and window layer animate in; About opens about 0.8 s later.
- [ ] Reloading in the same tab skips boot and welcome, and About does **not** auto-open.
- [ ] A new browser session shows boot and welcome again.
- [ ] Visiting `/projects/streamdrop` in a fresh session shows boot and welcome, then the StreamDrop document window, and About does **not** auto-open.
- [ ] With reduced motion on, boot and welcome complete in about 1.5 s with no springs or slides.

### Desktop
- [ ] Four icons in a right-aligned column at the top right: Projects, Certifications, Résumé, Portfolio.
- [ ] Single click selects one icon (tinted label); double click opens; Enter or Space opens.
- [ ] Dragging an icon lifts it and it springs back on release; no app opens after a drag.
- [ ] Drag on bare desktop draws a selection rectangle; intersected icons become selected; clicking empty desktop clears the selection.
- [ ] Right-click on the wallpaper shows the 7-row menu (with 2 separators, Lock in red). Each item works.
- [ ] "Developer" lets the next right-click show the native browser menu, once.
- [ ] Right-click on a desktop or dock icon shows 10 swatches; choosing one recolours desktop and dock icons immediately and persists after reload.
- [ ] Right-click inside any window shows no menu.
- [ ] Escape and click-outside close menus.
- [ ] About This System shows avatar, name, title, uptime, version 1.0.0 and the kernel. Escape, backdrop click and × close it.
- [ ] Lock shows a live 24-hour clock, the date, the avatar and the name. Click, Enter or Space unlocks.

### Dock
- [ ] Four icons (About, Terminal, Browser, Settings) with hover tooltips on the correct side for each dock position.
- [ ] Magnification grows icons smoothly near the pointer (desktop only) and can be turned off in Settings.
- [ ] Clicking an icon opens or focuses its app and plays a bounce. A running dot shows for open and minimised apps.
- [ ] Changing position, size or magnification in Settings updates the dock live and persists.
- [ ] The dock hides during boot and while any window is fullscreen.
- [ ] Arrow keys, Home and End move keyboard focus across dock items; Enter opens.

### Windows
- [ ] Default sizes match section 7.2. The Browser opens maximised. New windows cascade by 24 px.
- [ ] Only one window per app; reopening focuses it and restores it if minimised.
- [ ] Opening a different document while the viewer is open switches its content and title.
- [ ] Dragging by the header works and stays within margins. Dragging from the window buttons does not move the window.
- [ ] Double-clicking the header centres the window with a spring.
- [ ] All 8 resize handles work on desktop, with a minimum of 300 × 200.
- [ ] Close fades the window; minimise shrinks it toward the dock; fullscreen fills the screen and hides the dock; closing or minimising a fullscreen window restores the dock.
- [ ] Clicking a background window brings it to the front with an active border.

### Notifications
- [ ] First visit: the welcome notification appears about 1.5 s after the desktop, then the "first app" one.
- [ ] Each notification auto-hides after about 5.5 s, with about 0.8 s between queued ones.
- [ ] Desktop: slides in from the right, top-right placement, hover shows a close button.
- [ ] Mobile: drops in at top centre; swipe up dismisses it.
- [ ] Opening the Terminal, changing the wallpaper, changing a dock setting, running a hidden command, choosing Developer, and opening all four of About, Browser, Projects and Certifications each trigger their notification once, and never again after reload.
- [ ] The second visit shows the "welcome back" notification once.

### About app
- [ ] The sidebar shows avatar with online dot, name, title, location and timezone, and Email, GitHub, LinkedIn and n8n buttons. External ones open new tabs.
- [ ] Five tabs with a sliding emerald underline; content fades between tabs.
- [ ] Overview: tagline, lede, email, phone and location, 4 stats, 5 skill groups, 2 highlights, 2 community cards with working links.
- [ ] Projects: 6 cards with images (the GIF animates; StreamDrop shows text), repository index with 6 filter chips filtering correctly, and the "All 58 repositories" link.
- [ ] Certifications: 3 groups (3, 4 and 3 items) plus Education (2).
- [ ] Experience: 8 entries; 2 current entries have filled nodes.
- [ ] System Manual: info cards and two collapsibles that expand and collapse. No reference to any third-party template or Creative Commons licence.

### Browser app
- [ ] Opens maximised with one "Portfolio" tab; the address shows `https://vidashby.com/portfolio`.
- [ ] Clicking a project opens a new tab with its title, and the address shows `/portfolio/<slug>`. Clicking the same project again reuses that tab.
- [ ] Back returns the current tab to home. Forward is always disabled.
- [ ] + adds a home tab; × closes a tab; closing the last tab closes the window.
- [ ] Project page links open in new tabs.

### Folders and Document viewer
- [ ] The Projects folder lists 6 `.md` files; Certifications lists 4. The footer counts items.
- [ ] Double-click or Enter opens the file in the viewer with the file name as the title.
- [ ] Documents render headings, tables, images, links (new tab), lists and code as styled in section 13.
- [ ] A missing document shows the error state. An external image in a document shows the blocked placeholder.
- [ ] The Résumé desktop icon and `/resume` show the résumé titled "Résumé".

### Settings
- [ ] The desktop sidebar has 5 sections; mobile shows a card list with back navigation.
- [ ] Wallpaper: 9 thumbnails; clicking applies immediately, shows a blue ring and check, and persists.
- [ ] Dock: position radio cards, size segments and magnification switch all work live and persist.
- [ ] Icons and Terminal: 10-colour grids with live previews; choices apply app-wide and persist.
- [ ] About: name, version, a ticking uptime (d/h/m/s) and the kernel.
- [ ] "Change wallpaper" from the desktop menu opens Settings on Wallpaper even if Settings was already open on another panel.

### Terminal
- [ ] Banner, powerline prompt with `~` and `git:(main)` (desktop), and the input focused on open.
- [ ] `help` lists the 16 visible commands in order with aligned descriptions.
- [ ] `ls`, `cd projects`, `ls`, `cd ..`, `tree`, `cat about/contact.txt`, `cat projects/streamdrop.md`, `contact`, `resume`, `about`, `whoami`, `echo hi there`, `date` and `neofetch` produce the outputs described in section 15. The prompt path updates after `cd`.
- [ ] Error cases: `cd nowhere`, `cd about/skills.txt`, `cat`, `cat projects`, `ls nope`, and an unknown command (red).
- [ ] Tab completes `he` → `help `, and `cat proj` → `cat projects/`. It does not complete hidden commands.
- [ ] Up and Down recall history and restore the in-progress input. Ctrl+L clears the input line. `clear` wipes the scrollback and history but keeps the banner.
- [ ] Typing while the terminal (not the input) is focused goes into the input.
- [ ] Hidden commands (`sudo`, `rm -rf /`, `rm x`, `mkdir a`, `git status`, `git foo`, `coffee`, `cowsay hello`, `rev abc`, `apt moo`, `apt install x`, `ping example.com`) work and fire the hidden-feature notification once.
- [ ] `sl` animates a train across in about 3 s, then prints a joke line.
- [ ] `snake` plays on a 30 × 20 board at 120 ms per tick; eating increments the score; walls and self-collision end the game; Q or Esc exits and prints the final score.
- [ ] `tetris` and `2048` are not present as games.
- [ ] The terminal colour from Settings applies to all terminal text except red errors.
- [ ] `exit` closes the window; reopening starts fresh at `~`.

### Routes and SEO
- [ ] All 15 routes load the OS with the correct initial window, and the correct HTML title, description and canonical link.
- [ ] View-source of each route shows the JSON-LD (ProfilePage, Person, WebSite), the hidden site index and identity card, and (for document routes) the full document text.
- [ ] `/resume` view-source contains the hidden semantic résumé.
- [ ] `/sitemap.xml` lists 15 URLs; `/robots.txt` points to it; `/manifest.json` is valid; the favicons load; the Open Graph image is 1200 × 630.
- [ ] `/sales.html` is served unchanged.
- [ ] An unknown path shows a 404 (ideally the OS shell).

### Mobile (width under 768 px)
- [ ] About, Terminal, Settings and Browser fill the width above the dock and cannot be dragged. Folders and documents are inset and draggable. No resize handles.
- [ ] Dock without magnification; notifications at top centre with swipe-to-dismiss; Settings list/detail.
- [ ] Terminal input does not trigger iOS zoom; Enter closes the keyboard.
- [ ] No page scroll or bounce.

### Persistence and hosting
- [ ] Wallpaper, dock settings, icon colour and terminal colour survive a reload. Seen notifications never repeat.
- [ ] Works with storage disabled (preferences simply reset).
- [ ] The repository deploys as static files to GitHub Pages and to Cloudflare with no server code.
- [ ] No licence file is present; no Creative Commons or template attribution appears anywhere.
- [ ] No analytics requests are made.

---

# Appendix A: Owner content (verbatim)

Use all of the following exactly as written, including punctuation and the " | " separators.

## A.1 Profile

| Field | Value |
|---|---|
| Name | David Ashby |
| Given name | David |
| Family name | Ashby |
| GitHub handle | Cfomodz |
| Title | Quality, Security & Automation Engineer |
| Tagline | hacker by nature, programmer by trade |
| Lede | Quality engineer, ISO 27001 & 27701 lead auditor, and open-source developer. I build automation that drives defects out of systems. |
| Location | Salt Lake City, UT |
| Timezone | MT (UTC-7) |
| Email | d@vidashby.com |
| Phone (display) | 801.857.9474 |
| Phone (link) | tel:8018579474 |
| GitHub | https://github.com/Cfomodz |
| LinkedIn | https://www.linkedin.com/in/david-ashby/ |
| LinkedIn username (structured data) | david-ashby |
| n8n | https://n8n.io/creators/ |
| Site URL | https://vidashby.com |
| Source code URL | https://github.com/Cfomodz/vidashby.static |
| Content last updated (not currently displayed) | November 2026 |

## A.2 OS branding

| Field | Value |
|---|---|
| OS name | vidashbyOS |
| Monogram | DA |
| Version | 1.0.0 |
| Kernel | poka-yoke v9001 |
| Host name (for `guest@vidashby`) | vidashby |

**Avatar:** a square monogram image: "DA" in bold monospace, very dark charcoal (about `#0d1013`), on a diagonal gradient from mint green (about `#3ddc97`) to deep green (about `#0b7a5c`). It is displayed cropped to a circle. This is the owner's own simple asset. Recreate it as described.

**Favicon and app icons:** "DA" in green on a near-black rounded square (owner branding). Recreate them at the sizes in Appendix C.

## A.3 Stats (shown in this order)

| Value | Label |
|---|---|
| 58 | public source repositories |
| 128 | GitHub followers |
| #1 | Verified n8n creator in 2025 |
| 10 | active certifications |

## A.4 Featured projects (in this order)

The thumbnail is the image path or, if none, the thumb text. Links are in the format "label → URL".

**1. n8n Workflow Generator**
- Slug: `n8n-workflows`
- Repo: Cfomodz/community-use
- Repo meta: ★ 27 | 24 forks
- Description: In 2025 I was the #1 Verified Creator on n8n.io, with 204 workflow templates. I wrote Python that generates n8n workflows from API specs, then reverse-engineered the creator dashboard API so uploads ran automatically too. The paid workflows are free here for community use.
- Image: `/assets/projects/n8n.png`
- Highlight: 164 sold | $5,389
- Tags: Python; n8n; API reverse engineering
- Links: Repository → https://github.com/Cfomodz/community-use ; n8n profile → https://n8n.io/creators/

**2. Browser Use**
- Slug: `browser-use`
- Repo: browser-use/browser-use
- Repo meta: contributor
- Description: Contributor to an open-source AI browser agent with 119.1k stars. I closed 50 issues in 48 hours and worked with the founders on security hardening, bot-detection bypass and keeping credentials out of LLM contexts.
- Image: `/assets/projects/browser.gif` (animated)
- Highlight: 119.1k ★
- Tags: Python; Playwright; Security
- Links: Repository → https://github.com/browser-use/browser-use ; Website → https://browser-use.com/

**3. Chrome WebSocket Proxy for OBS**
- Slug: `obs-websocket-proxy`
- Repo: Patch-Code-Prosperity/Chrome-WebSocket-Proxy-for-OBS
- Repo meta: ★ 3
- Description: A Chrome extension that watches a page's WebSocket traffic and forwards it to OBS. Paired with generative voice, it runs a fully automated livestream that reacts to browser events such as scores, votes and purchases.
- Image: `/assets/projects/OBS-WS.png`
- Highlight: none
- Tags: JavaScript; WebSocket; Chrome extension
- Links: Repository → https://github.com/Patch-Code-Prosperity/Chrome-WebSocket-Proxy-for-OBS

**4. Pythonic Schwab API**
- Slug: `pythonic-schwab-api`
- Repo: Patch-Code-Prosperity/Pythonic-Schwab-API
- Repo meta: ★ 10 | 2 forks
- Description: A Python wrapper for the Charles Schwab trading API. I released it publicly to help developers move over during the TD Ameritrade to Schwab migration.
- Image: `/assets/projects/schwabpy.png`
- Highlight: none
- Tags: Python; REST APIs; Trading
- Links: Repository → https://github.com/Patch-Code-Prosperity/Pythonic-Schwab-API

**5. Event-Driven Label Printing**
- Slug: `label-printing`
- Repo: Cfomodz/Brother-QL-710W_Incrementing-Label-Creator
- Repo meta: none
- Description: Conditional printing for Brother QL label printers: when X happens, print a label carrying X's details. I've used it for incrementing inventory stickers, buyer tags and event badges.
- Image: `/assets/projects/labels.png`
- Highlight: none
- Tags: Python; Hardware; Automation
- Links: Repository → https://github.com/Cfomodz/Brother-QL-710W_Incrementing-Label-Creator

**6. StreamDrop**
- Slug: `streamdrop`
- Repo: Cfomodz/StreamDrop
- Repo meta: ★ 7 | 5 forks
- Description: Streams any website, PyGame app or local HTML file to YouTube around the clock from a cheap Ubuntu droplet.
- Image: none. Thumb text: StreamDrop
- Highlight: none
- Tags: Python; YouTube Live; Linux
- Links: Repository → https://github.com/Cfomodz/StreamDrop

## A.5 Repository index

**Categories, in this order (filter chips; the terminal files use the id):**

| id | Label |
|---|---|
| all | All |
| security | Security & OSINT |
| finance | Finance & trading |
| automation | Automation & streaming |
| hardware | Hardware & operations |
| tools | Tools & utilities |

**Repositories, in this order:**

| Name | URL | Description | Meta | Category |
|---|---|---|---|---|
| Schwab-API-Sandbox | https://github.com/Patch-Code-Prosperity/Schwab-API-Sandbox | A mock server for the official Schwab API, for testing without a live account. | ★ 13 \| Patch-Code-Prosperity | finance |
| spam-baiter | https://github.com/Cfomodz/spam-baiter | A bot that fights back against spammers and scammers, sometimes using AI. | Python \| ★ 6 | security |
| dmarket_bot | https://github.com/Cfomodz/dmarket_bot | An English translation of a DMarket trading bot, updated for the 2024 API. | Python \| ★ 3 | finance |
| audible-to-yoto | https://github.com/Cfomodz/audible-to-yoto | Converts Audible audiobooks to Yoto format, split by chapter. | Python \| ★ 3 | tools |
| Interactive-Livestream-Chaos-League | https://github.com/Cfomodz/Interactive-Livestream-Chaos-League | A fork of an open-source interactive Twitch livestream game. | C# \| ★ 2 \| fork | automation |
| browser-osint | https://github.com/Cfomodz/browser-osint | Browser-driven open-source intelligence gathering. | Python \| ★ 1 | security |
| passcode-pattern-recognition | https://github.com/Cfomodz/passcode-pattern-recognition | Educational proof of concept that infers 4-digit PINs from pin-pad movement patterns. | TypeScript \| ★ 1 | security |
| object-scanning-frontend | https://github.com/Cfomodz/object-scanning-frontend | A Flask and WebSocket app for semi-automated image and barcode capture. | JavaScript \| ★ 1 | hardware |
| DTMF-tone-cleaner | https://github.com/Cfomodz/Dual-Tone-Multi-Frequency-DTMF-tone-cleaner | Strips DTMF keypad tones out of call recordings. | Audio \| ★ 1 | security |
| Sales-Goal-Thermometer | https://github.com/Cfomodz/Sales-Goal-Thermometer | A live sales-goal thermometer that deploys as a serverless function. | TypeScript \| ★ 1 | automation |
| Plane-Eisenhower-Matrix-Wallpaper | https://github.com/Cfomodz/Plane-Eisenhower-Matrix-Desktop-Wallpaper-for-KDE-Plasma | Draws Plane issues as an Eisenhower matrix on your KDE Plasma wallpaper. | Python \| ★ 1 | tools |
| Impossible-Invoice | https://github.com/Cfomodz/Impossible-Invoice | Self-erasing, Mission: Impossible-style invoices that support rescheduling. | JavaScript \| ★ 1 | tools |
| Walgreen-Photo-Library-Downloader | https://github.com/Cfomodz/Walgreen-Photo-Library-Downloader | Bulk-downloads a Walgreens photo library. | JavaScript \| ★ 1 | tools |
| Tornado-Invest-API | https://github.com/Patch-Code-Prosperity/Tornado-Invest-API | An unofficial, reverse-engineered tornado.com Invest API in Python Requests. | Python \| Patch-Code-Prosperity | finance |
| Stock-Corporate-Action-Data | https://github.com/Patch-Code-Prosperity/Stock-Corporate-Action-Data | Corporate-action data (splits, delistings, ticker changes) collected from Robinhood announcements. | Python \| Patch-Code-Prosperity | finance |
| privacy-please | https://github.com/Cfomodz/privacy-please | A two-sided, hotel-style door shim, with print files and vector artwork. | 3D print | security |
| if-a-user-account-is-found | https://github.com/Cfomodz/if-a-user-account-is-found | Checks whether an email has an account by reading password-reset responses. | Python | security |
| Open-Demand-Letter | https://github.com/Cfomodz/Open-Demand-Letter | Demand-letter templates for do-not-call and TCPA violations. | Templates | security |
| accessibility-board | https://github.com/Cfomodz/accessibility-board | A DIY, 3D-printable three-key macro keyboard. | HTML | hardware |
| unity-livechat | https://github.com/Cfomodz/unity-livechat | Twitch chat integration for Unity games. | C# | automation |
| auto-browse-screen-recording | https://github.com/Cfomodz/auto-browse-screen-recording-video-for-voiceover | Scripted browsing that records screen video, ready for a voiceover. | TypeScript | automation |
| Zoom-Video-Auto-Editor | https://github.com/Cfomodz/Zoom-Video-Auto-Editor-for-vertical-video-participants | Automatically edits Zoom recordings into vertical, participant-focused video. | Python | automation |
| github-use | https://github.com/Cfomodz/github-use | Keeps watch on other GitHub repositories. | Python | automation |
| Open-edX-Accessibility-Reader | https://github.com/Cfomodz/Open-edX-Accessibility-Reader | A client-side reader and navigation aid for Open edX courses. | JavaScript | tools |
| FDG-ZUI | https://github.com/Cfomodz/FDG-ZUI | A force-directed graph inside a zoomable interface. | HTML | tools |

(In the Meta column, "\|" is just an escaped " | " separator. The displayed text is, for example, "★ 13 | Patch-Code-Prosperity".)

**All-repositories link:** https://github.com/Cfomodz?tab=repositories (link text "All 58 repositories on GitHub", where 58 is the first stat).

## A.6 Certifications

**Group "Audit & compliance"** (slug `audit-compliance`)

| Name | Issuer | Dates |
|---|---|---|
| ISO/IEC 27001:2022 Lead Auditor | Mastermind | Sep 2026 - Sep 2029 |
| ISO/IEC 27701:2025 Lead Auditor | Mastermind | Sep 2026 - Sep 2029 |
| Certified ISO 9001:2015 Lead Auditor Trained | Perry Johnson Registrars | Sep 2026 - Sep 2031 |

**Group "Security & IT"** (slug `security-it`)

| Name | Issuer | Dates |
|---|---|---|
| CompTIA Security+ | CompTIA | Nov 2024 - Nov 2027 |
| Computer Programmer | Brigham Young University-Idaho | Dec 2020 |
| Certified PC Pro | TestOut Corporation | Dec 2020 |
| Greenhouse Gas Accounting for IT | Cisco Networking Academy | Sep 2026 |

**Group "Quality & process"** (slug `quality-process`)

| Name | Issuer | Dates |
|---|---|---|
| Six Sigma Lean Green Belt Certified (LGBC) | Management & Strategy Institute | Jan 2026 |
| Six Sigma Lean Professional (SSLP) | Management & Strategy Institute | Jan 2026 |
| Certification in Error Proofing Techniques | Management & Strategy Institute | Jan 2026 |

## A.7 Education

| Name | School | Dates |
|---|---|---|
| Certificate, Computer Programming | Brigham Young University-Idaho | 2017 - 2020 |
| Logistics, Materials & Supply Chain Management | BYU Marriott School of Business | 2017 |

## A.8 Experience (in this order)

| When | Role | Org | Current | Description |
|---|---|---|---|---|
| Mar 2026 - present | Quality Engineer | Quality Electrical Systems | yes | Bringing AI into the physical world and automating data intelligence to drive defects out of systems. |
| Mar 2025 - Mar 2026 | AI Automation Workflow Creator | n8n | | #1 Verified Creator on n8n.io in 2025, with the most workflow templates published on the platform. |
| Feb 2025 - Aug 2025 | Web Automation Engineer & Developer | Browser Use | | Worked with the founders on security and reliability. I triaged security reports, managed the Discord community and issue tracker, wrote Python bot-detection bypasses and contributed code that keeps credentials confidential in LLM contexts. |
| Jan 2025 - Aug 2025 | Artificial Intelligence Engineer | METR | | Built AI-assisted workflows with secure coding practices, so automated outputs added no vulnerabilities or regulatory risk. |
| Jan 2021 - Apr 2024 | Software Developer, previously IT Support Specialist | Hughes Real Estate Group | | Automated internal processes, built tools for programmatic compliance analysis and reporting, and secured web apps and back-end systems. Also maintained Linux servers, domain controllers and Ubiquiti networks. |
| Oct 2020 - Aug 2022 | Operations & Marketing Consultant | SureSite LLC | | Automated manufacturing systems and tightened compliance in data-driven marketing. |
| 2017 - present | Open Source Developer | GitHub | yes | Years of public work with hundreds of forks, stars and follows. Projects span algorithmic trading, scam detection, data-in-use protection and physical bypass tooling. |
| Aug 2017 - Sep 2020 | Founder | BisTreck | | Built productivity tools for clients, with secure handling of their data. |

**Current employer** (structured data): Quality Electrical Systems, role Quality Engineer, start 2026-03.

## A.9 Skills (groups in order)

- **Quality & compliance:** ISO 27001 / 27701 / 9001 auditing; Lean Six Sigma; Error proofing; Root cause analysis; GDPR
- **Security:** Reverse engineering; API security; Web app security; OSINT; Social engineering; NFC / RFID; Physical security
- **Development:** Python; JavaScript / TypeScript; SQL; Flask; REST APIs; Playwright; n8n
- **Tools & infrastructure:** Burp Suite; Wireshark; Kali Linux; Docker; Linux admin; Active Directory; AWS / GCP
- **Hardware:** Raspberry Pi; Arduino; 3D printing; Laser engraving; HID devices

## A.10 Highlights

| Title | Detail |
|---|---|
| 4,119 orders on Whatnot | 10.1K followers and 4.9 stars from 1,321 reviews, built on AI-powered sourcing automation, which funded a first home. |
| DEF CON, multiple years | Hundreds of hours of training on exploits, system architectures and protocols. |

## A.11 Communities

| Name | Badge | Description | Link | CTA | Featured |
|---|---|---|---|---|---|
| (n8n) Nodes Automation Lab | Free \| 1,422 members | Learn automation principles, collaborate with other builders and use a shared workflow library. | https://www.skool.com/n8n-nodes-automation-lab-1570 | Join the community | yes |
| Beyond Nodes Automation Lab | Paid \| 89 members | Learn to earn with n8n and AI automation. | https://www.skool.com/beyond-nodes-automation-lab-2006 | Learn more | |

## A.12 Section headings used in the About app

These are part of the owner's content structure:

- Overview tab: "Skills", "Highlights", "Communities"
- Projects tab: "Portfolio", "More from GitHub"
- Certifications tab: the three group labels, then "Education"
- Experience tab: "Experience"

## A.13 Browser app home page

- Heading: Things I've built
- Intro: Selected open-source work across automation, security and hardware, with an index of more repos below.
- Section heading: More from GitHub
- Display address base: `vidashby.com/portfolio` (shown with `https://`)

## A.14 SEO text

**Site description (default meta description, structured-data description, identity card):**
> David Ashby: quality engineer, ISO 27001/27701 lead auditor and open-source developer. GitHub portfolio, certifications and experience.

**Per-route titles and descriptions:**

| Path | Title | Description |
|---|---|---|
| `/` | David Ashby \| Quality, Security & Automation Engineer | (site description) |
| `/about` | About | About David Ashby: projects, certifications, experience and skills. |
| `/resume` | Résumé | Résumé of David Ashby, Quality, Security & Automation Engineer. |
| `/projects` | Projects | Selected open-source work across automation, security and hardware. |
| `/certifications` | Certifications | Audit, quality and security certifications with issuers and dates. |
| `/projects/<slug>` | the project's title (A.4) | the project's description (A.4) |
| `/certifications/audit-compliance` | Certifications: Audit & compliance | ISO/IEC 27001:2022 Lead Auditor, ISO/IEC 27701:2025 Lead Auditor, Certified ISO 9001:2015 Lead Auditor Trained |
| `/certifications/security-it` | Certifications: Security & IT | CompTIA Security+, Computer Programmer, Certified PC Pro, Greenhouse Gas Accounting for IT |
| `/certifications/quality-process` | Certifications: Quality & process | Six Sigma Lean Green Belt Certified (LGBC), Six Sigma Lean Professional (SSLP), Certification in Error Proofing Techniques |
| `/certifications/education` | Education | Certificate, Computer Programming, Brigham Young University-Idaho; Logistics, Materials & Supply Chain Management, BYU Marriott School of Business |

(The general rule: a certification route's description is the certification names joined with ", ". The education description is each "name, school" joined with "; ".)

**Manifest:** name "David Ashby | vidashbyOS", short name "vidashbyOS", description "Quality, Security & Automation Engineer Portfolio".

**Social profiles for structured data and the identity card:**

| Platform | URL | Username |
|---|---|---|
| GitHub | https://github.com/Cfomodz | Cfomodz |
| LinkedIn | https://www.linkedin.com/in/david-ashby/ | david-ashby |
| n8n | https://n8n.io/creators/ | n8n creator |

---

# Appendix B: Owner documents (full text)

These are served at `/readmes/<name>.md`. Copy them exactly.

### B.1 `/readmes/resume.md`

````markdown
# David Ashby
**Quality, Security & Automation Engineer**

d@vidashby.com | 801.857.9474 | Salt Lake City, UT

[GitHub](https://github.com/Cfomodz) | [LinkedIn](https://www.linkedin.com/in/david-ashby/) | [n8n](https://n8n.io/creators/)

---

## Summary

Quality engineer, ISO 27001 & 27701 lead auditor, and open-source developer. I build automation that drives defects out of systems.

**58** public source repositories | **128** GitHub followers | **#1** Verified n8n creator in 2025 | **10** active certifications

---

## Technical Skills

**Quality & compliance**
ISO 27001 / 27701 / 9001 auditing, Lean Six Sigma, Error proofing, Root cause analysis, GDPR

**Security**
Reverse engineering, API security, Web app security, OSINT, Social engineering, NFC / RFID, Physical security

**Development**
Python, JavaScript / TypeScript, SQL, Flask, REST APIs, Playwright, n8n

**Tools & infrastructure**
Burp Suite, Wireshark, Kali Linux, Docker, Linux admin, Active Directory, AWS / GCP

**Hardware**
Raspberry Pi, Arduino, 3D printing, Laser engraving, HID devices

---

## Professional Experience

### Quality Engineer | Quality Electrical Systems
*Mar 2026 - present*

- Bringing AI into the physical world and automating data intelligence to drive defects out of systems.

### AI Automation Workflow Creator | n8n
*Mar 2025 - Mar 2026*

- #1 Verified Creator on n8n.io in 2025, with the most workflow templates published on the platform.

### Web Automation Engineer & Developer | Browser Use
*Feb 2025 - Aug 2025*

- Worked with the founders on security and reliability. I triaged security reports, managed the Discord community and issue tracker, wrote Python bot-detection bypasses and contributed code that keeps credentials confidential in LLM contexts.

### Artificial Intelligence Engineer | METR
*Jan 2025 - Aug 2025*

- Built AI-assisted workflows with secure coding practices, so automated outputs added no vulnerabilities or regulatory risk.

### Software Developer, previously IT Support Specialist | Hughes Real Estate Group
*Jan 2021 - Apr 2024*

- Automated internal processes, built tools for programmatic compliance analysis and reporting, and secured web apps and back-end systems. Also maintained Linux servers, domain controllers and Ubiquiti networks.

### Operations & Marketing Consultant | SureSite LLC
*Oct 2020 - Aug 2022*

- Automated manufacturing systems and tightened compliance in data-driven marketing.

### Open Source Developer | GitHub
*2017 - present*

- Years of public work with hundreds of forks, stars and follows. Projects span algorithmic trading, scam detection, data-in-use protection and physical bypass tooling.

### Founder | BisTreck
*Aug 2017 - Sep 2020*

- Built productivity tools for clients, with secure handling of their data.

---

## Featured Projects

### n8n Workflow Generator
*Python, n8n, API reverse engineering*

- In 2025 I was the #1 Verified Creator on n8n.io, with 204 workflow templates. I wrote Python that generates n8n workflows from API specs, then reverse-engineered the creator dashboard API so uploads ran automatically too. The paid workflows are free here for community use.
- Repo: [Cfomodz/community-use](https://github.com/Cfomodz/community-use)

### Browser Use
*Python, Playwright, Security*

- Contributor to an open-source AI browser agent with 119.1k stars. I closed 50 issues in 48 hours and worked with the founders on security hardening, bot-detection bypass and keeping credentials out of LLM contexts.
- Repo: [browser-use/browser-use](https://github.com/browser-use/browser-use)

### Chrome WebSocket Proxy for OBS
*JavaScript, WebSocket, Chrome extension*

- A Chrome extension that watches a page's WebSocket traffic and forwards it to OBS. Paired with generative voice, it runs a fully automated livestream that reacts to browser events such as scores, votes and purchases.
- Repo: [Patch-Code-Prosperity/Chrome-WebSocket-Proxy-for-OBS](https://github.com/Patch-Code-Prosperity/Chrome-WebSocket-Proxy-for-OBS)

### Pythonic Schwab API
*Python, REST APIs, Trading*

- A Python wrapper for the Charles Schwab trading API. I released it publicly to help developers move over during the TD Ameritrade to Schwab migration.
- Repo: [Patch-Code-Prosperity/Pythonic-Schwab-API](https://github.com/Patch-Code-Prosperity/Pythonic-Schwab-API)

### Event-Driven Label Printing
*Python, Hardware, Automation*

- Conditional printing for Brother QL label printers: when X happens, print a label carrying X's details. I've used it for incrementing inventory stickers, buyer tags and event badges.
- Repo: [Cfomodz/Brother-QL-710W_Incrementing-Label-Creator](https://github.com/Cfomodz/Brother-QL-710W_Incrementing-Label-Creator)

### StreamDrop
*Python, YouTube Live, Linux*

- Streams any website, PyGame app or local HTML file to YouTube around the clock from a cheap Ubuntu droplet.
- Repo: [Cfomodz/StreamDrop](https://github.com/Cfomodz/StreamDrop)

---

## Certifications

**Audit & compliance**

- ISO/IEC 27001:2022 Lead Auditor: Mastermind, Sep 2026 - Sep 2029
- ISO/IEC 27701:2025 Lead Auditor: Mastermind, Sep 2026 - Sep 2029
- Certified ISO 9001:2015 Lead Auditor Trained: Perry Johnson Registrars, Sep 2026 - Sep 2031

**Security & IT**

- CompTIA Security+: CompTIA, Nov 2024 - Nov 2027
- Computer Programmer: Brigham Young University-Idaho, Dec 2020
- Certified PC Pro: TestOut Corporation, Dec 2020
- Greenhouse Gas Accounting for IT: Cisco Networking Academy, Sep 2026

**Quality & process**

- Six Sigma Lean Green Belt Certified (LGBC): Management & Strategy Institute, Jan 2026
- Six Sigma Lean Professional (SSLP): Management & Strategy Institute, Jan 2026
- Certification in Error Proofing Techniques: Management & Strategy Institute, Jan 2026

---

## Education

- Certificate, Computer Programming: Brigham Young University-Idaho, 2017 - 2020
- Logistics, Materials & Supply Chain Management: BYU Marriott School of Business, 2017

---

## Highlights

- **4,119 orders on Whatnot:** 10.1K followers and 4.9 stars from 1,321 reviews, built on AI-powered sourcing automation, which funded a first home.
- **DEF CON, multiple years:** Hundreds of hours of training on exploits, system architectures and protocols.

---

## Communities

- **(n8n) Nodes Automation Lab** (Free | 1,422 members): Learn automation principles, collaborate with other builders and use a shared workflow library. [Join the community](https://www.skool.com/n8n-nodes-automation-lab-1570)
- **Beyond Nodes Automation Lab** (Paid | 89 members): Learn to earn with n8n and AI automation. [Learn more](https://www.skool.com/beyond-nodes-automation-lab-2006)
````

### B.2 `/readmes/n8n-workflows.md`

````markdown
# n8n Workflow Generator

`Cfomodz/community-use` | ★ 27 | 24 forks

![n8n Workflow Generator](/assets/projects/n8n.png)

In 2025 I was the #1 Verified Creator on n8n.io, with 204 workflow templates. I wrote Python that generates n8n workflows from API specs, then reverse-engineered the creator dashboard API so uploads ran automatically too. The paid workflows are free here for community use.

**Highlight:** 164 sold | $5,389

**Stack:** Python | n8n | API reverse engineering

## Links

- Repository: [github.com/Cfomodz/community-use](https://github.com/Cfomodz/community-use)
- n8n profile: [n8n.io/creators/](https://n8n.io/creators/)
````

### B.3 `/readmes/browser-use.md`

````markdown
# Browser Use

`browser-use/browser-use` | contributor

![Browser Use](/assets/projects/browser.gif)

Contributor to an open-source AI browser agent with 119.1k stars. I closed 50 issues in 48 hours and worked with the founders on security hardening, bot-detection bypass and keeping credentials out of LLM contexts.

**Highlight:** 119.1k ★

**Stack:** Python | Playwright | Security

## Links

- Repository: [github.com/browser-use/browser-use](https://github.com/browser-use/browser-use)
- Website: [browser-use.com/](https://browser-use.com/)
````

### B.4 `/readmes/obs-websocket-proxy.md`

````markdown
# Chrome WebSocket Proxy for OBS

`Patch-Code-Prosperity/Chrome-WebSocket-Proxy-for-OBS` | ★ 3

![Chrome WebSocket Proxy for OBS](/assets/projects/OBS-WS.png)

A Chrome extension that watches a page's WebSocket traffic and forwards it to OBS. Paired with generative voice, it runs a fully automated livestream that reacts to browser events such as scores, votes and purchases.

**Stack:** JavaScript | WebSocket | Chrome extension

## Links

- Repository: [github.com/Patch-Code-Prosperity/Chrome-WebSocket-Proxy-for-OBS](https://github.com/Patch-Code-Prosperity/Chrome-WebSocket-Proxy-for-OBS)
````

### B.5 `/readmes/pythonic-schwab-api.md`

````markdown
# Pythonic Schwab API

`Patch-Code-Prosperity/Pythonic-Schwab-API` | ★ 10 | 2 forks

![Pythonic Schwab API](/assets/projects/schwabpy.png)

A Python wrapper for the Charles Schwab trading API. I released it publicly to help developers move over during the TD Ameritrade to Schwab migration.

**Stack:** Python | REST APIs | Trading

## Links

- Repository: [github.com/Patch-Code-Prosperity/Pythonic-Schwab-API](https://github.com/Patch-Code-Prosperity/Pythonic-Schwab-API)
````

### B.6 `/readmes/label-printing.md`

````markdown
# Event-Driven Label Printing

`Cfomodz/Brother-QL-710W_Incrementing-Label-Creator`

![Event-Driven Label Printing](/assets/projects/labels.png)

Conditional printing for Brother QL label printers: when X happens, print a label carrying X's details. I've used it for incrementing inventory stickers, buyer tags and event badges.

**Stack:** Python | Hardware | Automation

## Links

- Repository: [github.com/Cfomodz/Brother-QL-710W_Incrementing-Label-Creator](https://github.com/Cfomodz/Brother-QL-710W_Incrementing-Label-Creator)
````

### B.7 `/readmes/streamdrop.md`

````markdown
# StreamDrop

`Cfomodz/StreamDrop` | ★ 7 | 5 forks

Streams any website, PyGame app or local HTML file to YouTube around the clock from a cheap Ubuntu droplet.

**Stack:** Python | YouTube Live | Linux

## Links

- Repository: [github.com/Cfomodz/StreamDrop](https://github.com/Cfomodz/StreamDrop)
````

### B.8 `/readmes/audit-compliance.md`

````markdown
# Certifications: Audit & compliance

| Certification | Issuer | Dates |
|---|---|---|
| ISO/IEC 27001:2022 Lead Auditor | Mastermind | Sep 2026 - Sep 2029 |
| ISO/IEC 27701:2025 Lead Auditor | Mastermind | Sep 2026 - Sep 2029 |
| Certified ISO 9001:2015 Lead Auditor Trained | Perry Johnson Registrars | Sep 2026 - Sep 2031 |
````

### B.9 `/readmes/security-it.md`

````markdown
# Certifications: Security & IT

| Certification | Issuer | Dates |
|---|---|---|
| CompTIA Security+ | CompTIA | Nov 2024 - Nov 2027 |
| Computer Programmer | Brigham Young University-Idaho | Dec 2020 |
| Certified PC Pro | TestOut Corporation | Dec 2020 |
| Greenhouse Gas Accounting for IT | Cisco Networking Academy | Sep 2026 |
````

### B.10 `/readmes/quality-process.md`

````markdown
# Certifications: Quality & process

| Certification | Issuer | Dates |
|---|---|---|
| Six Sigma Lean Green Belt Certified (LGBC) | Management & Strategy Institute | Jan 2026 |
| Six Sigma Lean Professional (SSLP) | Management & Strategy Institute | Jan 2026 |
| Certification in Error Proofing Techniques | Management & Strategy Institute | Jan 2026 |
````

### B.11 `/readmes/education.md`

````markdown
# Education

### Certificate, Computer Programming
Brigham Young University-Idaho | 2017 - 2020

### Logistics, Materials & Supply Chain Management
BYU Marriott School of Business | 2017
````

---

# Appendix C: Images and other static assets

## C.1 Owner project images (copy as-is; owner's own files)

All are under `/assets/projects/`.

| File | Size | Belongs to | Used where |
|---|---|---|---|
| `n8n.png` | 1920 × 991 PNG | n8n Workflow Generator (`n8n-workflows`) | About project card, Browser card and page, document |
| `browser.gif` | 800 × 450 animated GIF (about 4.7 MB) | Browser Use (`browser-use`) | same; must animate (do not convert to a static image) |
| `OBS-WS.png` | 1920 × 1080 PNG | Chrome WebSocket Proxy for OBS (`obs-websocket-proxy`) | same |
| `schwabpy.png` | 1031 × 370 PNG | Pythonic Schwab API (`pythonic-schwab-api`) | same (wide banner; shown with cover crop in 16:9 boxes) |
| `labels.png` | 1024 × 529 PNG | Event-Driven Label Printing (`label-printing`) | same |
| `press-pass.png` | 671 × 581 PNG | not linked to a current project (probably an event-badge or label-printing example) | **unused**; keep for the owner to decide |
| `workflow.png` | 1080 × 570 PNG | not linked to a current project (probably n8n-related) | **unused**; keep for the owner to decide |

StreamDrop has no image and uses the text thumbnail "StreamDrop".

## C.2 Branding assets (recreate)

| Asset | Description |
|---|---|
| Avatar | 256 × 256 square: "DA" monogram on a mint-to-deep-green diagonal gradient (Appendix A.2), shown as a circle |
| Favicon | `.ico` with 16 and 32 px sizes, plus a 96 × 96 PNG: "DA" in green on a near-black rounded square |
| Apple touch icon | 180 × 180 PNG, same motif |
| Manifest icons | 192 × 192 and 512 × 512 PNGs, same motif, safe for maskable cropping |
| Open Graph image | 1200 × 630 PNG; see section 17.4. Make a new one on an original background. |

## C.3 Wallpapers (create new)

Nine original, dark, abstract, high-resolution images (fluid shapes, swirls, waves, a deep-sea feel; mostly blues plus red, pink and purple accents). Each has a short display name and a recorded dark dominant colour for its loading placeholder. One dark-blue fluid image is the default. Do not reuse the original files.

## C.4 Standalone owner file

`/sales.html` (about 57 KB) is a self-contained "Sales Manager Dashboard" page the owner added to the repository before the OS rebuild. It is not linked from the OS. Copy it **byte-for-byte** to the site root. This spec does not describe or reimplement it.
