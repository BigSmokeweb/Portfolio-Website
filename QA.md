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
