# Setup guide: Ghost Protocol Labs profile and website

This repo does two jobs.

1. **The organization profile.** The README at the top of `github.com/Ghost-Protocol-Lab`. This is static, with no tokens, secrets or workflows.
2. **The website.** All twelve pages of your current site, plus the four mock sample reports, in `docs/`. Same structure and wording, in the graveyard theme. Plain HTML, CSS and JS, with no build step.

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

The site's file names match your current site (`index`, `about`, `services`, `pricing`, `sample-reports`, `tools`, `free`, `events`, `contact`, `past-engagements`, `trophy-room`, `achievements`, all `.html`, plus `downloads/sample-*.html`), so every link keeps working. Pick one option.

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
3. Copy the new site over it. Use the folder that holds `index.html`: the repo root, or `docs/` if Pages is set to `/docs`. Your repo has `index.html` at the root, so this is almost certainly the first one:
   ```bash
   # Pages source is the repo root:
   cp -r ~/Documents/fresh/Ghost-Protocol-Lab-profile/docs/. .
   # Pages source is /docs:
   cp -r ~/Documents/fresh/Ghost-Protocol-Lab-profile/docs/. docs/
   ```
4. The new site uses `css/` and `js/` instead of the old `assets/css/` and `assets/js/`. Once the new files are in, remove the old theme files, which nothing uses any more:
   ```bash
   git rm -r assets/css assets/js
   ```
   Your events now live in `js/events-data.js`, so the "Adding an event" path in that repo's own `README.md` is out of date: change `/assets/js/events-data.js` to `/js/events-data.js` there. Open the old `assets/js/events-data.js` first (`git show HEAD:assets/js/events-data.js`) if you added real events there, and copy them over.
5. Check, then publish:
   ```bash
   git status
   git add -A
   git commit -m "New graveyard theme"
   git push
   ```
6. The site updates in about a minute. Hard-refresh with Ctrl+Shift+R. If something looks wrong, `git revert HEAD` puts the old site back.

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
- **Add an event:** open `docs/js/events-data.js`, copy the commented template into the `GHPL_EVENTS` list, change the values and save. The Events page, the Free Stuff preview, the details panel, the local-time display, the deep link (`events.html#event-your-id`) and the calendar download all update by themselves. Use ISO times with an offset, for example `2026-12-20T18:00:00+05:30`. Leave `registerUrl` empty until registration opens.
- **Switch on a Free Stuff link:** open `docs/js/main.js` and fill in a value in `GHPL_CONFIG` at the top (`twitter`, `instagram`, `facebook`, `substack`, `beehiiv`, `discord`, `reddit`, `telegram`). An empty value shows a disabled `[LINK NOT SET]` button.
- **Tools, pricing, engagements, trophies, achievements, operators:** these are plain cards in `tools.html`, `pricing.html`, `past-engagements.html`, `trophy-room.html`, `achievements.html` and `about.html`. Replace the `[REDACTED]` and `[TBD]` values in the HTML.
- **Sample reports:** the four files in `docs/downloads/`. They look dark on screen and print as black on white.
- **Colors and fonts:** the palette is at the top of `docs/css/style.css`, in `:root`.
- **Art:** the favicon and graveyard are in `docs/assets/`. To change the profile art or the share image, edit the constants at the top of `scripts/make_assets.py` and run `python3 scripts/make_assets.py`. It rewrites `profile/assets/*.svg` and `docs/assets/og-image.png`.

## 7. What was copied, changed and added

All text comes straight from your current site's source files. I compared the rendered text of every original page with the new pages line by line: nothing is missing. Placeholders such as `EST. [TBD]`, `06 PROJECTS / [TBD]`, `[PRICE TBD]`, `[REDACTED]`, `[POST PLACEHOLDER]` and `[FREQUENCY TBD]` were copied on purpose. Replace them as things go live.

Differences from the old site:

- **Theme:** the graveyard look replaces the old dark-blue look. The page structure, section order, numbering (`01 / ABOUT + MISSION`, `09 / TOOLS`, `11 / FREE STUFF`, `12 / EVENTS` and so on) and wording are the same.
- **Pricing page:** one developer note on the old page said every price was "editable in GHPL_CONFIG". I replaced it with "Every price below is a placeholder until scope is agreed", because that file no longer holds prices.
- **Free Stuff, Writeups button:** it was blank on the old site. It now points to your `Damn_Practical_Write_Ups` repo. The Activities button points to the same address as before. Everything else stays `[LINK NOT SET]` until you fill it in (section 6).
- **Where the content lives:** the old pages built their cards (tools, pricing, reports, engagements, trophies, achievements) with JavaScript from a config block. Here they are plain HTML in each page, so they show without JavaScript and are edited in the page itself. `GHPL_CONFIG` now only holds the Free Stuff links. Events still come from `events-data.js`, in the same format as before.
- **Sample reports:** restyled to match, with the same content. One table row in the old Executive Summary was missing its closing tag. I fixed it.
- **Contact page:** the form is disabled and cannot send anything, as on the old page. A static site has no server to receive form data. When you are ready, add an email link or a form service.
- **Dummy event:** `[DUMMY EVENT] Sample Workshop Night` (20 December 2026) is still in `events-data.js`, as before. Delete it when you add real events.

## 8. Good to know

- Fonts (JetBrains Mono and Pirata One) load from Google Fonts. Without a connection the site falls back to system fonts and still works.
- The site reads fine without JavaScript. Scripts add the stars, floating ghosts, parallax moon, cursor trail, the mobile menu, the Events page and the Free Stuff links. The motion effects switch off for visitors who prefer reduced motion.
- A `.github` repo can also hold default community health files (`CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, issue templates) that apply to every org repo without its own. The five guidelines in the README's "Code of the crypt" would make a good `CODE_OF_CONDUCT.md`.
- Organization avatar, description and pinned repos are set in the organization's **Settings, Profile**, not in this repo.
