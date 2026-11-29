# Setup guide: Ghost Protocol Labs profile and website

This repo does two jobs.

1. **The organization profile.** The README at the top of `github.com/Ghost-Protocol-Lab`. This is static, with no tokens, secrets or workflows.
2. **The website.** Five pages in `docs/` with the same structure and wording as your current site, in the graveyard theme. Plain HTML, CSS and JS, with no build step.

## 1. What you need first

- You must be an **owner** of the Ghost-Protocol-Lab organization. Members cannot create this repo or edit the profile.
- `git` on your computer, for `publish.sh` and for updating the website.

## 2. Create the repository

1. Go to <https://github.com/organizations/Ghost-Protocol-Lab/repositories/new>.
2. Name it exactly **`.github`** (a dot, then `github`, all lowercase).
3. Set visibility to **Public**. A private `.github` repo will not show on the profile.
4. Leave "Add a README" unticked. Click **Create repository**.

## 3. Publish the files

Do not drag files into the GitHub website. It silently skips hidden files such as `.gitignore` and `docs/.nojekyll`. Use `publish.sh` instead, from a **fresh** folder:

```bash
cd ~/Documents
rm -rf fresh && mkdir fresh
unzip ~/Downloads/Ghost-Protocol-Lab-profile.zip -d fresh
cd fresh/Ghost-Protocol-Lab-profile
ls -A
```

`ls -A` should show `.gitignore`, `docs`, `profile`, `scripts` and `publish.sh`. Then:

```bash
bash publish.sh
```

When it asks for a password, use a **personal access token** (GitHub, Settings, Developer settings, Personal access tokens), not your GitHub password. The script clones the empty repo into a temporary folder, copies the files in, commits and pushes. It never deletes anything.

Then open <https://github.com/Ghost-Protocol-Lab> and hard-refresh with Ctrl+Shift+R. You should see the new profile.

**If images look broken:** every image in `profile/README.md` uses an absolute URL that assumes the default branch is `main`, for example `https://raw.githubusercontent.com/Ghost-Protocol-Lab/.github/main/profile/assets/hero.svg`. Absolute URLs are required because relative paths break on the organization page. If your default branch is not `main`:

```bash
sed -i 's#/\.github/main/#/.github/YOUR_BRANCH/#g' profile/README.md
```

Also check that the repo is public and named exactly `.github`.

## 4. Put the website online

The site's file names match your current site (`index.html`, `services.html`, `tools.html`, `free.html`, `contact.html`), so every link in the profile README keeps working. Pick one option.

### Option A (recommended): replace the current site, same address

Your site lives at `https://ghost-protocol-lab.github.io/Ghost-Protocol-Lab/`, which is the **Ghost-Protocol-Lab** repo. Put the new files in that repo and the address stays the same.

1. Open <https://github.com/Ghost-Protocol-Lab/Ghost-Protocol-Lab/settings/pages> and note the **Source**: which branch, and which folder (`/ (root)` or `/docs`).
2. Make a real clone, with its own `.git`:
   ```bash
   git clone https://github.com/Ghost-Protocol-Lab/Ghost-Protocol-Lab.git ~/Documents/GHPL-site
   cd ~/Documents/GHPL-site
   git rev-parse --show-toplevel     # must print .../GHPL-site, not your home folder
   ls                                # find where the current index.html is
   ```
3. Copy the new site over it. Use the folder that holds `index.html`: the repo root, or `docs/` if Pages is set to `/docs`.
   ```bash
   # Pages source is the repo root:
   cp -r ~/Documents/fresh/Ghost-Protocol-Lab-profile/docs/. .
   # Pages source is /docs:
   cp -r ~/Documents/fresh/Ghost-Protocol-Lab-profile/docs/. docs/
   ```
4. Check, then publish:
   ```bash
   git status
   git add .
   git commit -m "New graveyard theme"
   git push
   ```
5. The site updates in about a minute. Old files with other names are left alone. Delete them if you no longer need them.

### Option B: serve it from this `.github` repo

1. In this repo, go to **Settings, Pages, Source**, choose **Deploy from a branch**, then `main` and `/docs`, and save.
2. The address becomes `https://ghost-protocol-lab.github.io/.github/`.
3. I could not confirm that GitHub serves Pages from a repo literally named `.github`. If that address gives a 404, use Option A instead.
4. If you use this option, point the website links in the profile at the new address:
   ```bash
   sed -i 's#https://ghost-protocol-lab.github.io/Ghost-Protocol-Lab/#https://ghost-protocol-lab.github.io/.github/#g' profile/README.md docs/*.html
   ```

### The address inside the pages

Each HTML file has four absolute addresses used for link previews: `canonical`, `og:url`, `og:image` and `twitter:image`. They point to `https://ghost-protocol-lab.github.io/Ghost-Protocol-Lab/`. If the site ends up at a different address, change them in one go:

```bash
sed -i 's#https://ghost-protocol-lab.github.io/Ghost-Protocol-Lab/#NEW_ADDRESS/#g' docs/*.html
```

## 5. Preview the site on your computer

```bash
python3 -m http.server 8000 --directory docs
```

Open <http://localhost:8000>. Stop it with Ctrl+C.

## 6. Editing the site

- **Text:** edit the HTML files in `docs/`. Each page is one file. Keep a heading like `Pressure-test the <em>unknown.</em>` as it is. The `<em>` makes the green word.
- **Colors and fonts:** the palette is at the top of `docs/css/style.css`, in `:root`.
- **Art:** the favicon and graveyard are in `docs/assets/`. To change the profile art or the share image, edit the constants at the top of `scripts/make_assets.py` and run `python3 scripts/make_assets.py`. It rewrites `profile/assets/*.svg` and `docs/assets/og-image.png`.

## 7. What was copied, changed and added

Copied from your current site, on purpose: `EST. [TBD]`, `06 PROJECTS / [TBD]`, the `[REDACTED]` contact channels, `[POST PLACEHOLDER]`, `[FREQUENCY TBD]` and `[PREVIEW IMAGE]`. Replace them as things go live.

Things I changed or added:

- **Tools page:** it now shows the three planned names (GHOSTGRID, GHOSTPROXY, GHOSTPROBE) with `[SPEC REDACTED]`. Your old page listed none.
- **Free page:** it links to your repos for Writeups, Events (Event Hub and Event Finder) and Activities. The old page had no links, and it did not show where the Activities button should go, so I pointed it at the `Damn_Practical_Activities` repo.
- **Contact page:** the form is disabled and cannot send anything, as on the old page. A static site has no server to receive form data. When you are ready, add an email link or a form service.
- **Wording:** your old site's text could not be copied word for word in a few places on the Free and Contact pages and in the page subtitles. Those are close paraphrases. Compare them with the old pages before you switch over.

## 8. Good to know

- Fonts (JetBrains Mono and Pirata One) load from Google Fonts. Without a connection the site falls back to system fonts and still works.
- The site works without JavaScript. Scripts only add the stars, floating ghosts, parallax moon and cursor trail, and they switch off for visitors who prefer reduced motion.
- A `.github` repo can also hold default community health files (`CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, issue templates) that apply to every org repo without its own. The five guidelines in the README's "Code of the crypt" would make a good `CODE_OF_CONDUCT.md`.
- Organization avatar, description and pinned repos are set in the organization's **Settings, Profile**, not in this repo.
