# Vaibhav Ragube — Electrician website

Static one-page site (HTML/CSS/JS, no build step). Everything served lives in `public/`.

## Preview locally
```
cd public && python3 -m http.server 8080
```
Open http://localhost:8080

## Deploy to Cloudflare

**Option A — Cloudflare Pages (dashboard, auto-deploy on every push)**
1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Pick this repository.
3. Framework preset: **None**. Build command: *(leave empty)*. Build output directory: **`public`**.
4. Save and Deploy. You get a `*.pages.dev` URL; add a custom domain under the project's *Custom domains* tab.

**Option B — Wrangler CLI (current live deployment)**
```
npx wrangler login      # or set CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID
npx wrangler deploy
```
`wrangler deploy` runs `scripts/build-worker.mjs`, which bundles everything in `public/`
into one Worker (`dist/`, git-ignored). Live at
https://vaibhavragube.lexauraa.in (custom domain, set in `wrangler.jsonc` → `routes`)
and https://vaibhav-ragube-electrician.varadmodhekar101.workers.dev

## Editing
- Phone / WhatsApp number: search for `919604155196` in `public/index.html`.
- Photos: `public/assets/img/`; videos: `public/assets/video/` (posters are the `.jpg` files next to each video).
