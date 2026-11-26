# Anshuj Rawat — Portfolio

A modern, dark fire-themed, interactive single-page portfolio built from the information in
`Anshuj_Rawat_Resume_Updated_.pdf` and `Anshuj_Resume.pdf`.

## Run it

Open `index.html` directly in a browser, or serve the folder locally:

```powershell
cd portfolio
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Files

- `index.html` — page structure and all portfolio content
- `styles.css` — dark design system, animations and responsive layout
- `script.js` — all interactions (vanilla JS, no dependencies)
- `assets/Anshuj_Rawat_Resume.pdf` — resume copy used by the download buttons

## Features

- Dark glassmorphism design with animated gradient mesh, grid backdrop and cursor spotlight
- Sticky glass navigation with scroll progress, active-section highlighting and mobile menu
- Hero with typewriter roles, live New Delhi (IST) clock and animated code/orbit visual
- Scroll-reveal animations with animated stat counters and skill progress bars
- Filterable skill grid with four persisted fire-themed accents (fire, ember, gold, magma)
- Filterable and searchable project grid with 3D tilt and detailed case-study modals
- Interactive experience/education timeline and certification cards
- Fully interactive terminal: `help`, `about`, `skills`, `projects`, `experience`, `education`,
  `contact`, `open <id>`, `theme <accent>`, `resume`, `github`, `banner`, `whoami`, `date`, `clear`
  — with command history (↑/↓), Tab autocomplete and `/` deep-link shortcut
- One-click copy for email and phone, plus a contact form that opens a prefilled email
- Back-to-top button, toast notifications, keyboard accessibility and reduced-motion support

## Editing content

Project case-study copy lives in the `projects` object in `script.js`. Section text, links and
project cards live in `index.html`. Accent colours are defined at the top of `styles.css`.
