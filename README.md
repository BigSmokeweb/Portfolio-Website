# Portfolio OS

A working interactive portfolio built with React, TypeScript, Vite, CSS, GSAP, and Zustand. The desktop entrance uses the supplied **Moody Minimalist Desk with Dim Earth Globe.png** unchanged. The purple desktop reference guides the recreated live interface.

## Run locally

Requires Node.js 22.18 or newer.

```powershell
npm ci
npm run dev
```

Open the Local URL printed by Vite. `npm run build` creates the static production site in `dist/`; `npm run preview` serves that build. `npm test` checks arithmetic parsing and window-management behavior.

## The experience

- The monitor starts with PORTFOLIO and MILIND PORTFOLIO. The desktop fades in during the first 12% of scrolling. Reverse scrolling restores the title before entry. The desktop is interactive throughout the zoom. Shut down from Start or Settings to fade to black and return to the opening scene. The arrow and power button also start entry. Reduced motion skips the camera zoom.
- Laptop and phone entrance modes share the same title, boot and OS. Viewport widths choose a starting mode. This is responsive presentation, not hardware detection. The entrance keeps all branding and entry controls within the physical device, with no outer header, caption, or footer.
- On phones, apps use a touch-friendly full-screen layout. Closing an app returns to the home screen.
- Click or tap desktop shortcuts and Explorer folders once. Keyboard users can focus controls with Tab and activate shortcuts or folders with Enter.
- Windows open, drag, resize from all sides and corners, minimize, maximize, restore and stack. Double-click a title bar to toggle maximization. The taskbar switches or minimizes apps. Its rightmost narrow button shows the desktop.
- This PC and File Explorer include drives, browsable folders, breadcrumbs, back/forward history, search, and grid/list views.
- The virtual desktop uses neutral Windows-style window surfaces, larger labels, vector device and folder icons, tab close buttons, and a full-width taskbar. Explorer includes working name sorting and a New note command.
- Terminal supports `help`, `about`, `projects`, `skills`, `resume`, `contact`, `ls`, `dir`, `cd`, `pwd`, `open`, `theme`, `whoami`, `date`, `echo`, `history`, `github`, `linkedin`, and `clear`. It is a simulated portfolio terminal and never runs system commands.
- Notepad edits and saves browser-local notes and downloads a plain-text copy. Calculator parses arithmetic safely without evaluating JavaScript.
- Browser opens external addresses in real browser tabs and searches portfolio folders. Recycle Bin restores deleted notes.
- Start menu searches apps and folders. Settings provides violet, blue, and black wallpapers, reduced motion, optional startup audio, locking, and shutdown. Quick settings and a live local-time calendar are available in the desktop taskbar.

## Add personal content

Edit **`src/content.ts`** to set the name, bio, email, GitHub and LinkedIn URLs, resume URL, skills, education, certificates, achievements, and projects. Put local resume/project files inside `public/` and use root-relative paths such as `/resume.pdf`.

`monitorTitle` and `monitorSubtitle` control the lettering inside the physical screen. The Orbitron font is served locally from `public/fonts/`; its SIL Open Font License is included in `public/fonts/OFL-Orbitron.txt`.

The portfolio contains 15 public projects. Each detail view includes an overview, technologies, two sections on how it works, source code and any available demo or local screenshot. Search for a project name or a technical detail such as “walk-forward validation”. In Terminal, try `project Journi` or `experience`. The Certificates folder links to the KSPL completion certificate on LinkedIn, which may require sign-in.

The lock screen accepts any demo password or guest entry. Browser-local storage holds only notes and presentation preferences. No backend, visitor accounts, real device filesystem, or contact submission service is connected.

## Main files

| File | Responsibility |
| --- | --- |
| `src/Entrance.tsx` | Physical devices, boot, measured monitor zoom, login |
| `src/App.tsx` | Desktop, taskbar, Start/search, clock, menus |
| `src/Window.tsx` | Drag, resize, window chrome |
| `src/store.ts` | Window state, focus, settings and local persistence |
| `src/Explorer.tsx` | Folder navigation and portfolio content |
| `src/Apps.tsx` | Terminal, Notepad, Calculator, Settings, Browser, Bin |
| `src/content.ts` | Editable personal content |
| `src/Projects.tsx` and `src/projects.css` | Project lists, detail views and responsive typography |
| `src/Phone.tsx` and `src/phone.css` | Touch navigation and phone layouts |

## Hosting status

The production build is a static site. A private Sites project was registered, with its identity retained in `.openai/hosting.json`, but no source, asset, or build was uploaded: automatic approval review rejected remote source synchronization pending explicit user permission. Local development is fully available independently of hosting. Do not create a duplicate Site; reuse the persisted project ID if publication is approved later.
