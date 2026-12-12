# Abdullah Waseem, personal website

A dark, minimal studio style portfolio. Near black canvas, white type, one warm light section, large type and project cards that lead the page.

Built by hand with HTML, CSS and JavaScript. No frameworks and no build step.

## Structure

```
index.html          All content. Edit text here.
css/style.css       Design system: colors, type, layout, sections
js/main.js          Grid animation in the hero, scroll reveals, word by word
                    statement, custom cursor, footer wordmark fit, Toronto clock
assets/favicon.svg  Favicon
```

## Run locally

```
python -m http.server 5500
```

Then open http://localhost:5500.

## Editing content

- Projects live in `<div class="work__grid">`. Each `<a class="card">` is one project. Change `--tone` on `.card__media` to set its color.
- Experience rows live in `<ol class="rows">`.
- Colors and spacing are CSS variables at the top of `css/style.css`.
- The typeface is Outfit from Google Fonts.

## Deploy

The site is static. Drop the folder onto GitHub Pages, Netlify, Vercel or Cloudflare Pages with no build command.
