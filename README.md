# Abdullah Waseem — Personal Website

"Signal on Paper" — a Swiss/International-style single-page portfolio that treats a career
in energy regulation like a well-set regulatory document: strict 12-column grid, numbered
sections, one signal-orange accent, and a dot-matrix "capacity map" motif drawn from the
CCIM work at the Ontario Energy Board.

Built by hand: vanilla HTML / CSS / JS. No frameworks, no build step.

## Structure

```
index.html          All content — edit text here
css/style.css       Design system (palette, type, grid, sections)
js/main.js          Canvas dot-grid hero, scroll reveals,
                    scroll-spy nav, progress rail, footer clock
assets/favicon.svg  "AW." monogram favicon
```

## Run locally

Any static file server works. From this folder:

```
python -m http.server 5500
```

Then open http://localhost:5500. (Opening `index.html` directly in a browser also works —
Google Fonts load online and fall back to system fonts offline.)

## Deploy

The site is fully static — drop the folder onto any host:

- **GitHub Pages**: push to a repo, enable Pages on the root.
- **Netlify / Vercel / Cloudflare Pages**: drag-and-drop or connect the repo. No build command; output directory is the root.
- Point `abdullahwaseem.com` at the host's DNS target.

## Editing content

- **Email / links**: search `index.html` for `mailto:` and the footer links block.
- **Experience rows**: `<ol class="xp-list">` — each `<li class="xp-row">` is one role.
  The `xp-row--current` class controls which node pulses.
- **Projects**: `<div class="proj-grid">` — six `<a class="cell">` tiles linking to GitHub.
- **Palette**: CSS custom properties at the top of `css/style.css`.

## Small delights

- Press <kbd>g</kbd> anywhere to toggle the 12-column grid overlay.
- The orange square on the left rail tracks scroll progress (wide screens).
- The footer clock ticks in Toronto time.
- Everything honors `prefers-reduced-motion`.
