# Portfolio OS | Milind’s project handoff

## How I’d explain it to Claude

I’m Milind. I’m building a personal portfolio that visitors explore like a computer. The opening view shows a physical desk. My portfolio lives inside the monitor. Scrolling brings you toward it, and the title gives way to a working desktop. You can stop halfway, open This PC, browse Projects, and keep zooming with the same folder open. Choosing Shut down plays an animation that brings you back to the desk.

Please work from the attached source or my current working directory. Keep the existing React and TypeScript implementation, the original desk photograph, the lettering inside the screen, and the ability to interact during the zoom. When I say “the PC,” I usually mean the virtual desktop and its apps. If I say “the desk,” I mean the physical entrance. Read the relevant files before proposing changes. Leave missing personal information blank until I supply it.

The starting visual reference was [CSI SIES GST](https://csi.siesgst.ac.in/), specifically how it places its identity inside a physical monitor. My version has its own artwork, branding, Windows-inspired interface, and portfolio content.

## What a visitor can do

1. **Arrive at the desk.** On a wide display the supplied photo shows a dark desk, black monitor, blue backlighting, headphones, keyboard, mouse, mug, plant, and globe. The image stays uncropped at rest. Empty space around it is intentional when screen proportions differ. Keep the outside of the device free of headers, captions, extra calls to action, and footers.
2. **Enter the monitor.** The screen reads **PORTFOLIO**, with **MILIND PORTFOLIO** underneath in locally hosted Orbitron. Scroll, click the screen, tap the arrow, or use the physical power control. The power control includes a boot sequence and an optional startup sound. Ordinary entry goes directly to the desktop.
3. **Explore during the zoom.** The desktop fades in over the first 12% of the scroll. As soon as it starts appearing, its controls accept input. A single click or tap opens a shortcut or folder. Clicking blank wallpaper can finish the zoom. An icon click should open its app in place. Scrolling backward retraces the camera path.
4. **Browse the portfolio.** Open This PC, then Portfolio (D:), then Projects. Alternatively, search from Start or enter `projects` in Terminal. These paths lead to the same portfolio data. System (C:) opens Settings.
5. **Manage windows.** Drag by the title bar, resize from any edge on desktop or laptop, double-click the title bar to maximize or restore, or use the window buttons. The taskbar switches and minimizes apps. Phone apps fill the space between the status bar and bottom navigation.
6. **Lock or shut down.** Lock opens a simulated sign-in screen. Guest entry or any demo password returns to the session. Shut down from Start, Settings, or a visible device power control. The current view pauses for a spinner and “Shutting down,” fades to black, pulls back from the current zoom, and reveals the original title. Shutdown clears open windows. Saved notes and preferences remain.

## How the code fits together

This is a client-side single-page website. React 19 renders the interface, TypeScript defines the data and window states, and Vite handles development and production builds. GSAP drives the camera and timed transitions. Zustand shares window and preference state. CSS, SVG, and Lucide React provide the visual interface. The desk is a PNG with live HTML positioned over it. There is no 3D engine, backend, database, account system, or real operating-system access.

| Area | Files | What to look for |
| --- | --- | --- |
| Startup | `index.html`, `src/main.tsx` | React root, base styles, app import, final responsive overrides |
| Session and desktop | `src/App.tsx` | Running, lock, and shutdown modes. Shortcuts, taskbar, Start, search, calendar, quick settings, context menu, notifications |
| Physical entrance | `src/Entrance.tsx`, `src/MonitorTitle.tsx` | Device selection, boot, physical screen bounds, live desktop layer, lock screen, shutdown message |
| Motion | `src/useScreenScroll.ts`, `src/scene-geometry.ts` | Native scroll tracking, GSAP ticker, camera transform, desktop sizing, automated entry, shutdown timeline |
| Window manager | `src/store.ts`, `src/Window.tsx`, `src/window-layout.ts` | Open, focus, stacking order, minimize, maximize, close, dragging, resizing, clamping to the desktop |
| Portfolio | `src/content.ts`, `src/Explorer.tsx` | Personal data, folder definitions, navigation history, breadcrumbs, search, sorting, grid/list layouts, detail pages |
| Other apps | `src/Apps.tsx`, `src/calculator.ts` | Terminal commands, notes, browser, calculator parser, Settings, Recycle Bin |
| Artwork | `src/Icon.tsx`, `src/Wallpaper.tsx`, `public/` | Custom SVG icons and wallpaper, desk photograph, favicon, Orbitron fonts and license |
| Styling | `src/styles.css`, `src/desktop-native.css`, `src/responsive.css`, `src/monitor-title.css`, `src/entrance-scroll.css` | Base styles, Windows-like surfaces, small-window rules, dot lettering, sticky camera and shutdown layers |
| Checks | `tests/*.test.mjs`, `QA.md` | Node tests and notes from several revisions. Older login and double-click observations are historical. |

## The main engineering challenge

The photograph, camera, and desktop need to line up at every scroll position. The screen must remain usable even when the monitor has a different aspect ratio from the browser.

- **Initial fit.** The photo at `public/assets/desk-scene.png` is 1746 × 901. Entrance fits it inside the viewport without stretching. The monitor glass starts at 24.65% from the left and 20.92% from the top of the photo. Its width is 48.47% and its height is 46.8%. Replacing the photo would require recalibrating the glass and power control.
- **Scroll distance.** A sticky viewport occupies 100dvh inside a 245dvh wrapper. The remaining roughly 145dvh drives the zoom. The hook measures the actual available distance. GSAP smooths the scroll position and eases the camera so the frame starts and stops gently.
- **Camera.** `screenCamera()` measures the display rectangle, calculates the scale needed to cover the viewport, and translates the monitor toward the center. The photograph may leave the viewport during the intentional zoom.
- **Live content.** `desktopFrame()` finds the visible portion of the transformed screen and sizes a separate HTML desktop layer to match it. The class name `.desktop-preview` is historical. This layer contains the real desktop. It becomes interactive when progress exceeds zero. Keeping it mounted avoids losing folder history, window state, and app input as the zoom finishes.
- **Pointer accuracy.** Window dragging and resizing divide pointer movement by the displayed scale. Context menus also convert viewport coordinates to desktop coordinates. A ResizeObserver tracks desktop dimensions. Keep this conversion if changing transforms.
- **Power cycle.** The shutdown timeline holds the message for about 1.15 seconds, fades it for 0.35 seconds, reverses zoom over 1.55 seconds, then fades the black screen to the title. Reduced motion shortens this sequence and skips continuous camera zoom. A manual scroll back to zero hides the desktop without clearing the session. Explicit shutdown resets it.

## Desktop apps and data

| App | Current behavior |
| --- | --- |
| This PC and File Explorer | Virtual drives, eight portfolio folders, back/forward/up, breadcrumbs, folder search, name sorting, grid/list view, and New note |
| Terminal | Simulated commands including `help`, `ls`, `cd projects`, `about`, `projects`, `skills`, `resume`, `contact`, `open notes`, `theme blue`, and `clear`. Commands never run on the visitor’s computer. |
| Notepad | Creates, saves, renames and downloads multiple local text files on all layouts. |
| Calculator | Parses arithmetic expressions without evaluating JavaScript |
| Browser | Searches portfolio folders and opens external web addresses in a separate browser tab |
| Settings | Wallpaper choices, reduced motion, optional startup audio, lock, and shutdown |
| Recycle Bin | Restores deleted desktop documents. Name collisions receive a numbered suffix. |

Zustand stores one window per app ID. Reopening an app focuses or restores it. Folder navigation can update an existing Explorer window. Window bounds and stacking are session state. The original localStorage keys are `os.note`, `os.wallpaper`, `os.motion`, and `os.sound`. Nothing syncs across devices. The simulated lock screen provides no security or authentication.

### Content Milind still needs to supply

Edit `src/content.ts`. The eight folders are **About Me, Projects, Resume, Certificates, Experience, Education, Achievements, and Contact**. The name and monitor headings are configured. The GitHub profile and 15 public projects are configured. The bio, public email, LinkedIn, resume, skills, internship and education come from the supplied resume and profile README. The skills list remains in Terminal and the resume. The three roles belong to one KSPL internship. Dates and the completion certificate were checked against the signed-in LinkedIn profile. LinkedIn may require sign-in to see the certificate. Preserve the empty states until real content is available.

Each project uses its repository name as a stable ID. Source links derive from the configured GitHub profile. Keep preview images under public/projects and add a url only for a verified demo. Projects.tsx renders the list and detail pages. Search by name, repository or technology, or try `project Journi` in Terminal. Place a resume at `public/resume.pdf` and set the profile’s resume field to `/resume.pdf` when available. Files under `public/` will be publicly accessible in a deployed build.

## Responsive behavior

| Browser width | Entrance | Desktop behavior |
| --- | --- | --- |
| 1200 px and up | Original desk photo | Floating windows, shortcuts, taskbar |
| 760–1199 px | CSS laptop | Floating windows with compact layouts as space decreases |
| Below 760 px | CSS phone | Swipe-to-unlock, paged home, dock, full-screen apps and app switcher |

The entrance responds to viewport width, including rotation. The app body also uses CSS container queries so a narrow Explorer window can simplify its sidebar and toolbar even on a wide desktop. Check both viewport size and window size when diagnosing layout issues.

## Run and verify

Use Node.js 22.18 or newer. The current Windows working directory is `D:\Portfolio\portfolio-os`. An older README mentions E:. If using the ZIP, extract it and open a terminal in the directory containing `package.json`.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually http://127.0.0.1:5173/. In a second terminal, run the following checks.

```sh
npm test
npm run build
npm run preview
```

The build type-checks the project and produces static files in `dist/`. Preview serves that build locally. The source uses root-relative asset paths, so check paths before deploying under a URL subdirectory.

**Version status.** The earlier working tree was pushed as commit 7365d5b on [main](https://github.com/BigSmokeweb/Portfolio-Website). The following desktop features were developed after that snapshot.

## Desktop and laptop features from 760 px

Touch-first landscape screens up to 1000 px wide and 500 px tall keep the phone interface on rotation. See src/layout.ts. On tablets, press and hold for half a second for context menus. Move before the hold completes to drag.

Phone.tsx shares the OS and document stores. Swipe or tap to unlock. Use the page dots or swipe across Home. Pull down from the status bar for quick controls, or from the home grid for search. The bottom buttons open the switcher, Home and search. Swipe up from that row to go home.

- Drag one icon or a selection to rearrange. Drag a rectangle on empty wallpaper or Ctrl-click for multiple icons. Grid cells are stored in `os.iconGrid`. Right-click the background for View, Sort by or Refresh. Item menus provide Open and Properties.
- In Explorer, click to open or use arrows to select and Enter to open. Ctrl-click toggles, Shift extends, Ctrl+A selects all. Details shows Name, Type and Description. The status bar reports the selected count.
- Drag a title bar to either side to snap, to a corner for quarter sizing when space permits, or to the top to maximize. Resize from all sides and corners. Minimize and close use short animations. Desktop apps remain mounted during lock.
- Hover a running taskbar icon for a thumbnail captured when the preview opens. Right-click an app for its commands or the bar for desktop commands. Start supports arrows, Home, End, Enter and Escape.
- A loading cursor and optional Web Audio effects respond to app events. The bell keeps up to 50 notifications for the session, including dismissed toasts. Shutdown clears them.
- Source files include DesktopIcons.tsx, desktop-grid.ts, DesktopMenu.tsx, navigation.ts, TaskbarTools.tsx, DesktopFeedback.tsx and windows-desktop.css in src/. Keep physical entrance and camera logic separate.

**Verification status.** See QA.md for the desktop revision. All 31 Node tests and the production build passed. Browser checks used isolated Chrome against Vite.

### Manual acceptance checklist for Claude

- At 1286 × 1020, confirm the whole desk is visible at rest and the title sits inside the glass.
- Stop at roughly 50% scroll. Single-click This PC, then Projects. Confirm the camera stays in place, the correct folder opens, and dragging follows the pointer.
- Continue to full zoom and back. Confirm the same folder remains open. Try Start, search, and the taskbar at partial zoom.
- Shut down from both halfway and full zoom. Check the spinner, black screen, reverse movement, and final title. Enter again and confirm windows reset but saved notes remain.
- Try lock and guest unlock, keyboard navigation, and reduced motion. Rotate a phone while a window is open.
- Check 390 × 844, 844 × 390, 768 × 1024, and 1366 × 768. Watch for clipped controls, page scrolling when an app should scroll, and invisible layers intercepting clicks.

## A short request to give Claude after attaching the files

> Read this handoff and inspect the attached source. Summarize how the physical monitor, scroll animation, and live desktop interact. Preserve single-click access at partial zoom, the uncropped desk, and animated shutdown. Before editing, tell me which files are relevant to my requested change. After editing, run the tests and build, then distinguish browser checks you actually performed from anything still unverified. My next change is ______.


## Windows desktop revision

On all devices, use Notepad (Notes on phones) → New to create a text file. Changes autosave. Ctrl+S saves explicitly. Use Explorer → Documents to browse, search or download notes. Select a file with arrows, then use F2 or Delete. Restore it from Recycle Bin. The original note seeds Welcome.txt when the document store is first created. The shared document store lives in os.documents.v1. Deleted files remain local until restored or browser storage is cleared.

The virtual desktop has a full-width taskbar, custom vector artwork, keyboard navigation, context commands and launch motion. Quick settings controls desktop brightness and app cue volume via os.brightness and os.volume. Sound must be enabled. The entrance uses its existing power sound. The sliders never change device settings. No files are uploaded.

See Documents.tsx, note-files.ts, documents.css, DeskArtwork.tsx, desktop-finish.css and window-motion.ts alongside the existing desktop modules.
