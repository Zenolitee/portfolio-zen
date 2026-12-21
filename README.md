# portfolio-zen

Personal portfolio — white and typographic, with a live ASCII bonsai on the home page. Each leaf cluster is a project.
Live at https://zenolitee.github.io/portfolio-zen/

## Run locally

ES modules need a server (not `file://`):

```sh
python -m http.server 8765
# open http://localhost:8765/
```

## Checks

```sh
npm test              # all tests/*.test.mjs: bonsai, projects, showcase, content, link checker (Node 22+, no dependencies)
npm run check-links   # every internal link resolves
```

## Add a project

1. Copy `_templates/project.html` to `projects/<slug>.html` and fill in the UPPERCASE placeholders.
2. Put `poster.jpg` (1280×720 still) and `preview.mp4` (short silent clip, 16:9) in `assets/projects/<slug>/`.
   Encode clips small and web-safe: `ffmpeg -i in.mp4 -vf scale=960:540,fps=25,format=yuv420p -c:v libx264 -crf 28 -an -movflags +faststart preview.mp4`
3. Copy a `<section class="project">` block in `projects/index.html`, add matching leaves in `js/bonsai.js` and a `.branch` label in `index.html`, then run `npm test`.

Notes work the same way with `_templates/note.html` and `notes.html`; create the `notes/` folder for the first note.

## Bonsai

`js/bonsai.js` draws the tree on a canvas. `TREE` holds its branches and leaf clusters (`pads`); a pad's `id`
matches a project section in `projects/index.html` and a `.branch` label in `index.html`.

`js/projects.js` reuses the same drawing for the tall tree beside the projects list.

## Archive

`archive/blackhole/` is the previous home page, still working: open `archive/blackhole/index.html` on the local server.
Its tests run with `npm run test:archive`.

Design notes: `docs/superpowers/specs/2026-09-30-portfolio-design.md`.
