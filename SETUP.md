# Setup guide: database, private repo, new hosting

**What changes.** Your portfolio content (projects, designs, videos, images, order) now lives in a free **Supabase** database instead of files in GitHub. You edit it in `/admin/` and it appears on the site immediately, with no publishing step and no redeploy.
Because GitHub Pages can't serve a private repository on a free account, the site moves to free hosting that can: **Cloudflare Pages** (or Netlify). Set aside about 40 minutes. Do the steps in order.

```
Visitors ──► Cloudflare Pages (your site files, from the private GitHub repo)
                 │ reads content
                 ▼
            Supabase (database + image storage) ◄── /admin/ page (you, signed in)
```

---

## Step 1. Create the database (Supabase, free)
1. Go to https://supabase.com, sign up, and click **New project**. Pick any name, choose the region closest to your visitors, and save the database password somewhere safe. Wait a minute or two while it sets up.
2. In the left menu open **SQL Editor** → **New query**.
3. Open `supabase/setup.sql` from this folder in any text editor and copy everything into the query.
4. **Change `you@example.com` to your own email address** (the line marked `EDIT THIS`). Use lowercase. This is the only account allowed to change your site.
5. Press **Run**. You should see "Success". (It is safe to run again if you edit it.)

## Step 2. Create your admin login and lock the door
1. Left menu → **Authentication** → **Users** → **Add user** → **Create new user**. Enter the same email as in step 1, choose a strong password, and tick **Auto Confirm User** if it is offered. Create it.
2. **Important:** turn off public sign-ups. Go to **Authentication** → **Sign In / Providers** (or Settings) and switch **off** "Allow new users to sign up". If you skip this, strangers could create accounts. (The database rules would still stop them editing, but turn it off anyway.)

## Step 3. Copy your two keys into the site
1. In Supabase open **Project Settings** → **API Keys** (or the **Connect** button at the top). Copy:
   - the **Project URL** (looks like `https://abcdxyz.supabase.co`)
   - the **publishable key** (starts with `sb_publishable_`; on older projects the **anon** key works the same)
2. Open `assets/config.js` and paste them in place of `YOUR-PROJECT...` and `YOUR-PUBLISHABLE-KEY`.
3. These two values are meant to be public, so don't worry about the file being in the repo. **Never** put a `service_role` or `secret` key anywhere in the site.

## Step 4. Update your repository
1. Unzip the download. Copy everything in its `site` folder into your repository, replacing files when asked.
   **Do not delete** the `data` folder or `assets/uploads` already in your repo. You need them for the one-time import in Step 7, and they hold your existing project screenshots.
2. Commit and push to `main` (GitHub web upload works too). Make sure hidden items came along: the `.github` folder and the `_headers` file.

## Step 5. Host the site (Cloudflare Pages, free, works with private repos)
1. Create a free account at https://dash.cloudflare.com.
2. Go to **Workers & Pages** → **Create** → choose the **Pages** option (it may appear as "Looking to deploy Pages? Get started" or a **Pages** tab) → **Connect to Git**.
3. Authorize the Cloudflare GitHub app. Choose **Only select repositories** and pick your portfolio repo, so nothing else is shared.
4. Settings: branch `main`, **Framework preset: None**, **Build command:** leave empty, **Build output directory:** `/` (or `.`). Click **Save and Deploy**.
5. After a minute you get an address like `your-project.pages.dev`. Open it, and open `/admin/` on it.
6. Optional: **Custom domains** in the project settings to use your own domain.

Cloudflare labels move around from time to time. What matters is: connect the Git repo, no build command, publish the root folder.

*Alternative: Netlify.* **Add new site → Import an existing project** → pick the repo → leave the build command empty and publish directory `.`. On Netlify's free plan, deploys, traffic and requests share a monthly credit allowance, and the site pauses if it runs out, so Cloudflare is the safer free choice.

## Step 6. Make the repo private and switch off GitHub Pages
Only after Step 5 works:
1. On GitHub: repo **Settings** → **Pages** → unpublish or disable the old GitHub Pages site (it can't run on a private repo anyway, and its deploy error will stop).
2. **Settings** → **General** → scroll to **Danger Zone** → **Change repository visibility** → **Make private**.
3. Cloudflare keeps deploying from the private repo through the app you authorized. If a deploy ever says it can't access the repo, reinstall the Cloudflare GitHub app on that repository.

## Step 7. First sign-in and importing your existing content
1. Open `https://your-site/admin/`, sign in with the email and password from Step 2.
2. The list will be empty. Click **Import my existing site content**. This copies your current projects, designs and videos (from the old `data` files) into the database in one go. You never have to retype them.
3. Done. Every change from now on saves instantly.

### Using the admin
- **Reorder:** grab a card by its ⠿ handle and drag. On the keyboard, tab to the handle and press the arrow keys. The order is saved automatically and is the order shown on your site.
- **Add images by dragging:** drop pictures onto the dashed box at the top. In **Graphic design** you can drop many at once and each becomes a design. In **Portfolio** and **Video editing**, dropping an image opens a new item with the image ready. You can also drop an image onto the box inside the edit window to replace it, or just click the box to browse.
- **Edit / Delete:** buttons on each card. Deleting also removes the image from storage.
- **Hide without deleting:** untick "Show on my site" in the editor.
- Images are shrunk to 1400px wide WebP in your browser before upload, so they stay small and fast.

## Step 8. Stop the free database from pausing (important)
Free Supabase projects are paused after about a week of low activity, which would take your portfolio's content offline until you press Resume. Visitors count as activity, but quiet weeks happen. The file `.github/workflows/keep-alive.yml` fixes it by reading one row twice a week.
1. GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
2. Add `SUPABASE_URL` (your Project URL) and `SUPABASE_KEY` (your publishable key).
3. **Actions** tab → "Keep database awake" → **Run workflow** once to test. It should turn green.
Also watch for Supabase's warning email before a pause. A paused project can be resumed from the Supabase dashboard (**Restore project**) for up to a year. Paying for the Pro plan removes pausing entirely.
Even if the database is unreachable, the site shows the last content each visitor's browser saw, and then your old `data` files, so it never goes blank.

## Backups
In Supabase, **Table Editor** → `items` → **Export** → CSV now and then. Images live in **Storage** → `media`. Keep your old `data` folder in the repo as a safety copy.

## Making code changes later
CSS and JavaScript files are cached for a year for speed. After you edit `assets/style.css`, `assets/main.js` or the admin files, change the number in `?v=6` in `index.html` / `admin/index.html` (to `?v=7`, and so on), or visitors keep seeing the old version. Content changes made in the admin never need this.

## Troubleshooting
| Problem | Fix |
|---|---|
| Admin says "Open assets/config.js and paste…" | Step 3 not done, or the file wasn't uploaded/redeployed. |
| "Invalid login credentials" | Wrong email or password. Reset the password in Supabase → Authentication → Users. |
| "This account is not allowed to edit" | The email in `setup.sql` differs from the one you signed in with. Fix it and run the SQL again. |
| Site shows old projects, not my database | Hard refresh (Ctrl+Shift+R). Check `assets/config.js` has real values and the site redeployed. |
| Images missing | Run `setup.sql` again (it makes the `media` bucket public). Check **Storage** shows a `media` bucket marked Public. |
| Cloudflare can't read the repo | Reinstall the Cloudflare GitHub app for that repo (GitHub → Settings → Applications). |
| Site shows nothing and Supabase says "paused" | Press **Restore project** in Supabase, then complete Step 8. |

Contact-form setup is separate: see `CONTACT-FORM-SETUP.md`.
