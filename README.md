# Aaron Rib — Portfolio

Static website for flutist Aaron Rib (they/them). Plain HTML, CSS, and a little
JavaScript — no build step or framework.

## Structure

- `website/` — the published site
  - `index.html`, `about.html`, `media.html`, `contact.html`, `thanks.html`
  - `css/home.css` — all styles (light + dark themes)
  - `js/theme.js` — the light/dark toggle
  - `fonts/`, `images/`, `audio/` — assets
  - `CNAME` — custom domain for GitHub Pages

## Preview locally

Serve the `website/` folder with any static server, e.g.:

```sh
cd website && python3 -m http.server 8000
```

Then open http://localhost:8000/

## Hosting

Deployed to GitHub Pages from the `website/` folder by
`.github/workflows/deploy-pages.yml` on every push to `main`.

The contact form is handled by [Web3Forms](https://web3forms.com) (client-side),
so Aaron's email address is never exposed in the page.
