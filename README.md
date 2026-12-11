# Auto Flow — landing site

Static landing page for Auto Flow (car wash POS, Cape Town). No build step, no dependencies to install.

## Files
| File | What it is |
|---|---|
| `index.html` | the whole page |
| `styles.css` | all styling |
| `app.js` | motion layer: hero particle network, 3D tilt cards, scroll animations, count-up stats, marquee, preloader |

## Editing
- Text, prices, testimonials and FAQ all live in `index.html`.
- Colours are CSS variables at the top of `styles.css` in `:root` (`--blue`, `--cyan`, etc.).
- `app.js` enhances on top; if you edit the HTML class names, keep the ones `app.js` looks for.

## Deploying
GitHub Pages: Settings → Pages → Source "Deploy from a branch" → branch `main`, folder `/ (root)`. Nothing else needed.
