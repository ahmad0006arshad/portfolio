# Muhammad Ahmed — Portfolio

Static site (HTML, CSS, JavaScript) hosted on GitHub Pages. Content lives in `data/projects.json` and `data/designs.json`; you edit it from `/admin/`.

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
