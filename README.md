# Muhammad Ahmed — Portfolio

Static site (HTML, CSS, JavaScript) with content stored in Supabase and edited from `/admin/`.

## Setup
See **SETUP.md**: database (Supabase), private repo, hosting (Cloudflare Pages), admin usage, and keep-alive. Content is edited at `/admin/` and stored in the database; no republishing is needed.

## Local preview
`python3 -m http.server` in this folder, then open http://localhost:8000 (opening index.html directly will not load the data files).

## Videos
The database can't host large video files. Upload the video to YouTube or Vimeo (unlisted is fine), then paste its link in the admin's **Video editing** tab. It plays inside the site's pop-up.

## Performance notes
Fonts are self-hosted in `assets/fonts/` (no Google Fonts request). `robots.txt` keeps `/admin/` out of search results. Keep uploaded images reasonable; the admin already resizes them to 1400px wide and converts to WebP.

## Contact form
See `CONTACT-FORM-SETUP.md` to make the form send real emails with spam protection.
