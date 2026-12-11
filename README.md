# Muhammad Ahmed — Portfolio

Static site (HTML, CSS, JavaScript) hosted on GitHub Pages. Content lives in `data/projects.json`, `data/designs.json` and `data/videos.json`; you edit it from `/admin/`.

## Publish
Repo **Settings → Pages**: Deploy from branch `main`, folder `/ (root)`. Site: `https://<username>.github.io/<repo>/`

## Admin page
Open `https://<username>.github.io/<repo>/admin/`.

1. Create a token: GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate.
   - Repository access: **Only select repositories** → this repo
   - Permissions: **Contents: Read and write**
2. Sign in with your username, repo name, branch and the token.
3. Add, edit, reorder or delete items, then press **Publish changes**. One commit is made; the live site updates in about a minute.

Only someone holding a token with write access to the repo can publish. Keep the token private, and use “Remember me” only on your own device.

## Local preview
`python3 -m http.server` in this folder, then open http://localhost:8000 (opening index.html directly will not load the data files).

## Videos
GitHub can't host large video files. Upload the video to YouTube or Vimeo (unlisted is fine), then paste its link in the admin's **Video editing** tab. It plays inside the site's pop-up.

## Performance notes
Fonts are self-hosted in `assets/fonts/` (no Google Fonts request). `robots.txt` keeps `/admin/` out of search results. Keep uploaded images reasonable; the admin already resizes them to 1400px wide and converts to WebP.

## Contact form
See `CONTACT-FORM-SETUP.md` to make the form send real emails with spam protection.
