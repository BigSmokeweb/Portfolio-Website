# Verification

## Build and automated behavior

- `npm run build`: TypeScript check and Vite production build passed.
- `npm test`: all 7 tests passed.
- Dependency audit: 0 reported vulnerabilities at installation.
- The arithmetic tests cover operator precedence, parentheses, signs, percentages, decimal precision, division by zero, malformed expressions, and rejection of JavaScript input.
- Window tests cover one instance per application, focus order, minimize/restore, closing the active window, preserving bounds through maximization, initial bounds at four viewport sizes, and repeated folder-navigation requests.

## Browser checks

- Desktop image, monitor button, boot, screen zoom, guest login, and desktop entry.
- Explorer project folder, back navigation, breadcrumbs, and searching through the desktop launcher.
- Opening applications through Terminal; help and projects commands.
- Pointer dragging and resizing; minimize, maximize, restore, and taskbar activation.
- Calculator UI: `2 + 3 × 4 = 14`.
- Notepad text persisted through a page reload. Verification text was removed afterward.
- Changing blue/violet wallpaper in Settings.
- Phone mode at approximately 390 × 844: side power button, login, full-screen apps, home screen, and single-tap folder navigation. No horizontal document overflow was observed.
- Laptop entrance at approximately 1024 × 768: laptop power button and successful login handoff.
- Browser console had no captured warnings or errors during the completed checks.

Review JPEGs are stored in `qa/` (excluded from hosting source). Personal information, profile destinations, certificates, education, and a resume remain intentionally unconfigured. Real-device and cross-browser coverage beyond the connected preview browser has not been performed.

## Hosting

No source or asset upload was performed. Automatic approval review rejected private remote source synchronization because that upload lacked explicit user authorization. The local production output is in `dist/`; the registered Site identity is retained in `.openai/hosting.json` for a later authorized publish.

## Full-image fit correction

The entrance now scales the desk image to fit inside the viewport rather than filling and cropping it. Browser checks at 1440 × 900 and 1920 × 700 confirmed that all four image edges stay visible and that the monitor screen overlay retains its normalized position and size. The TypeScript and production build checks passed. The review capture is `qa/full-desk-entrance.jpg`.

## Entrance cleanup

Removed the entire entrance header (branding, tagline and sound toggle), intro caption and secondary power CTA, and footer (device selector, decorative copy and skip link). Device mode still follows viewport width and sound remains configurable in OS Settings. The monitor power glyph is anchored at source-image coordinates approximately (1268, 622), centered on the lower-right bezel above its existing indicator, and scales with the image. Its invisible 44 × 44 click target remains keyboard accessible. Browser verification found no removed overlay elements remaining, confirmed that the full image stays visible, and saved `qa/clean-desk-entrance.jpg`. The production build passed.

## Monitor lettering

Added the requested PORTFOLIO heading with MILIND PORTFOLIO beneath it, inside the screen. The heading uses locally hosted Orbitron with a CSS dot pattern and soft white glow. A subtle on-screen arrow and the existing bezel power button both start the same boot sequence. Browser checks confirmed that the font loaded, the title fits inside the screen, the removed exterior overlays remain absent, and the arrow starts booting. Review capture: `qa/monitor-lettering.jpg`. The production build passed.

## Virtual desktop and scroll revision

Revised the virtual PC interface with neutral window chrome, clearer native-style vector icons, readable desktop and app labels, a functional Explorer toolbar, name sorting, and tab close controls. Removed decorative desktop captions. The physical desk image was not changed.

The desktop fades in over the first 12% of scrolling. The same live desktop remains inside the monitor throughout the zoom. Check single-click folder navigation halfway in and shutdown from both halfway and full zoom. The lock screen remains available from Start. All 22 tests and the production build passed. Tests cover camera transforms, desktop alignment, fade timing, and window bounds.

The updated localhost preview responds with HTTP 200 and serves the revised desktop stylesheet and camera module. Visual browser verification for this revision could not run: the computer-use helper fails to start with Windows error 267 after the workspace drive changed from E: to D:. Earlier browser screenshots describe the prior version, not this revision.

## Desktop revision following 7365d5b

Chrome checks used 1366 × 768 and partial zoom with actual pointer coordinates. The earlier browser helper problem was worked around using isolated headless Chrome. Each stage passed npm test and npm run build.

| Stage | Tests | Browser checks |
| --- | --- | --- |
| 1 | 24 | Rearranged an icon, reloaded, checked position, selected multiple icons with a box, opened This PC and Projects without zooming |
| 2 | 24 | Open and Properties menus, project properties, icon size, sort by name, refresh, alignment at partial zoom |
| 3 | 25 | Grid and Details navigation, Shift range, highlighted rows, count, Enter and Back |
| 4 | 26 | Hover and restore previews, taskbar menu, Start arrows, Explorer state after unlock, left resize, left snap and close |
| 5 | 27 | Loading cursor, notification history and clearing, sound preference, shutdown return, 390/1199/1200 device boundaries |

Reviewed screenshots of Explorer at partial and full zoom and verified the same two selections survived. Start search opened Terminal with Enter. Other browsers, real touch hardware, audible quality, all eight resize directions by hand, and missing personal links remain unverified. Automated geometry tests cover all eight directions.

## Desktop files and visual refinement

All stages passed npm test and npm run build. Browser tests used isolated Chrome at 1366 × 768 on localhost. Screenshots are under the local ignored qa directory.

| Stage | Node tests | Browser checks | Screenshot |
| --- | --- | --- | --- |
| File lifecycle | 29 | Created two notes, saved, reloaded, reopened the correct text, deleted, restored | desktop-1.png |
| Input | 30 | Desktop arrows and Enter, F2, Delete, restore via menu at half zoom | desktop-2.png |
| Visuals | 30 | Original SVG icons, active window, Start and title-bar actions | desktop-3.png |
| Controls | 31 | Brightness overlay, mute, keyboard adjustment and saved levels | desktop-4.png |
| Motion | 31 | Launch keyframes, lock and unlock, hover preview, notification centre and reduced motion | desktop-5.png |

No real device settings are changed. Physical audio, screen reader behavior, browser storage eviction and browsers other than Chrome were not tested.

## Responsive device checks

Use a fresh browser context with touch emulation. On 768 × 1024 and 1024 × 768, enter the laptop, hold This PC for 500 ms and release. Confirm a menu appears without launching. Tap to open, drag the title to the left edge, resize from the right, right-click a folder and try Details, Arrow Down and Enter. Hover the running taskbar button with a mouse.

At 390 × 844 and touch-first 844 × 390, unlock by swiping up or tapping. Check both home pages, the dock, all six apps and the bottom navigation. Swipe up on the bottom row to return home, pull down on the status bar for controls and search for a project. Verify switching back to a note preserves edits. Delete, restore and search for a note. Rotate with Calculator open and Reduce motion enabled. Check full screen bounds and the displayed number. Shut down and verify the entrance returns at scroll position zero. A mouse-only 844 × 390 viewport should still enter the laptop.

Chrome emulation does not verify physical safe areas, native keyboard resizing, OS gesture interception, Safari audio or hardware touch behavior.
