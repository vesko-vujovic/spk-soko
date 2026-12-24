# SPK Soko Cetinje website

Hugo site for the mountaineering club, hosted on GitHub Pages and edited through [Sveltia CMS](https://sveltiacms.app) at `/admin/`.
Guide for club members (in Montenegrin): [UPUTSTVO.md](UPUTSTVO.md).

## Run it locally

Install Hugo 0.172.1 or newer (`brew install hugo`), then:

```bash
hugo server
```

Open http://localhost:1313.

## Put it on GitHub

1. Create a **public** repository, for example `spk-soko`.
2. Push this folder to it:

   ```bash
   git init -b main
   git add .
   git commit -m "First version of the site"
   git remote add origin git@github.com:YOUR-NAME/spk-soko.git
   git push -u origin main
   ```

3. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
4. If the first run failed because step 3 was not done yet, open **Actions > Objava sajta** and choose **Run workflow**.

The site address is set automatically. For your own domain, add it under **Settings > Pages**.

## Editing with Sveltia CMS

The editor is at `https://YOUR-NAME.github.io/spk-soko/admin/`. Its forms are in `static/admin/config.yml`.
The deploy workflow fills in the repository name, so there is nothing to edit there.

**Who can edit:** anyone with write access to the GitHub repository, and nobody else. At first that is only the owner.

### Sign in (works right away)

Choose **Sign In Using Access Token**, follow the link to GitHub, create the token and paste it.
To limit the token to this site, create a [fine-grained token](https://github.com/settings/personal-access-tokens/new)
for this repository only, with **Contents: Read and write**. A token is a password: never share or commit it.

### Add more editors

1. On GitHub: **Settings > Collaborators > Add people**, and enter their GitHub username.
2. They accept the invitation, open `/admin/` and sign in with their own token.

### Later: a "Sign In with GitHub" button

Easier for non-technical members. It needs a free Cloudflare account:

1. Deploy [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) and register the GitHub App as described there.
2. In `static/admin/config.yml`, set `base_url` to the worker address and `auth_methods` to `[oauth]`.

For members without a GitHub account there is [Sveltia CMS Additions](https://sveltiacms.app/en/docs/additions), also on Cloudflare.

## Where things are

| What | Where |
|---|---|
| Hikes | `content/ture/` |
| Trips and events | `content/akcije/` |
| News and annual reports | `content/novosti/` |
| Phone, email, document links | `data/klub.yaml` |
| Photos | `assets/images/` |
| Colours and styles | `assets/ananke/css/soko.css` |
| Page templates | `layouts/` |
| Editing forms | `static/admin/config.yml` |
| Build and deploy | `.github/workflows/objava.yml` |
| Base theme | `themes/ananke/` (do not edit; files in `layouts/` override it) |

## Good to know

- Photos are resized and converted to WebP during the build, but the originals stay in the repository.
  Sveltia CMS shrinks new uploads to 2000 px WebP. GitHub Pages limits a site to 1 GB.
- A nightly build moves finished trips from "Naredne akcije" to "Ranije akcije".
  GitHub pauses scheduled runs in public repositories after 60 days without activity; any new post still builds the site.
- All 2026 posts and eight older ones were migrated from the old blog with photos at up to 2000 px. The Osmogrk photos (2025) and the
  home page photo are still small copies; replace them with originals.

## Licences

- Theme: [Ananke](https://github.com/gohugo-ananke/ananke), MIT (`themes/ananke/LICENSE.md`).
- Fonts: Barlow and DM Serif Display, SIL Open Font License (`static/fonts/`).
- Texts, photos and logo belong to the club.
