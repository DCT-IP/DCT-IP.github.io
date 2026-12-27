# DCT-OS / Personal desktop

A retro desktop portfolio built with HTML, CSS, and native JavaScript modules.
No framework, package install, or build step is required.

## Run locally

From the repository root:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Open **http://127.0.0.1:8765/**. Use an HTTP server rather than opening
`index.html` directly: JavaScript modules and project Markdown need HTTP.

The site targets the root of **dct-ip.github.io**. GitHub Pages uses `404.html`
to send deep links back through the app router. Python's simple server does not
implement that fallback; to test a deep link locally, use
`/?p=/projects/quant-risk` or navigate from the desktop.

The stylesheet links, entry script, and import map in `index.html` share a
release version. For a new release, update that version throughout the page.
Add new JavaScript modules to the import map so indirect imports use the same
release as the entry script.

## Current features

- A staged, skippable boot sequence, shown once per tab session.
- Desktop icons for About, Projects, Comments, Terminal, Resume, Contact, and Settings.
- Independent windows with focus stacking, dragging, minimize, maximize, and close.
- A taskbar that switches apps, restores minimized windows, and shows the desktop.
- Amber, green, midnight, paper, and system-following themes.
- Full-workspace app windows on phones; independently scrolling content.
- Keyboard window movement and reduced-motion support.
- Terminal navigation, command history, autocomplete, search, and contact copying.
- Project write-ups stored as Markdown and a public Comments app backed by GitHub Issues.

Windows stay mounted when minimized; terminal history stays available until that
window is closed. Window positions and open apps reset when the page reloads.
Theme preferences persist when browser storage is available.

## Editing project write-ups

Edit `data/project-posts/<project-slug>.md` and reload the matching project page.
For example, edit `data/project-posts/quant-risk.md` for QUANT//RISK. Project titles,
taglines, and repository links are in `data/projects.js`. Use Markdown paragraphs,
headings, lists, bold text, inline code, or fenced code blocks. Single-line HTML
comments outside code blocks are hidden, so you can use them as writing reminders.

Commit and deploy the Markdown changes to publish them.

## Visitor comments

Visitors can draft feedback in **Comments** or open the project topic from
**Comment on this project**. **Continue on GitHub** prefills a new public issue.
Visitors sign in and submit it on GitHub. The desktop lists recent feedback
and links to the issue threads for replies. Manage those threads from the
portfolio repository's **Issues** tab.

## Where to edit

| File | Responsibility |
| --- | --- |
| `index.html` | Desktop shell, startup overlay, and taskbar |
| `data/apps.js` | Desktop app registry, titles, icons, and routes |
| `data/profile.js` | Personal details, contact links, resume summary |
| `data/projects.js` | Project list, descriptions, screenshots, repository URLs |
| `data/project-posts/*.md` | One Markdown write-up per project |
| `src/main.js` | App wiring and event handling |
| `src/window-manager.js` | Window lifecycle, focus, dragging, geometry |
| `src/views.js` | Portfolio, terminal, and settings views |
| `src/comments.js` | GitHub feedback form and issue links |
| `src/project-writeup.js` | Markdown write-up loading |
| `src/cli.js` / `data/commands.js` | Terminal behavior and help |
| `src/router.js` | Routes and legacy project URLs |
| `src/boot.js` / `src/theme.js` | Startup and appearance preferences |
| `src/icons.js` | Small SVG application icons |
| `styles/tokens.css` | Theme palettes |
| `styles/desktop.css` | Desktop, windows, taskbar, responsive layout |
| `styles/views.css` | Portfolio and comments styles |
| `styles/boot.css` / `styles/terminal.css` | Startup and terminal styles |
| `assets/Resume.pdf` | Downloadable resume |

Profile and project content stays separate from the desktop/window system.
For a new app, add a registry entry and a matching view; use the window mount
callback in `main.js` if it needs interactive behavior.

## Browser checks

With the local server running, open **http://127.0.0.1:8765/tests/browser.html**.
It exercises desktop startup, CSS loading, window controls, routing, themes, CLI
commands, comments, project write-ups, and small-screen layouts. Temporary test
preferences are restored afterward.

<!--  -->Also check dragging with a mouse or touch pointer and PDF viewing in your browser. Google Fonts is optional; local monospace fallbacks
remain available when offline.
---
