#!/usr/bin/env bash
# publish.sh: push this folder to the Ghost-Protocol-Lab/.github repo, hidden files included.
#
# Why this exists: dragging files into the GitHub website silently skips hidden files and folders
# (like .gitignore and docs/.nojekyll). This script uses git, which never skips them.
#
# It is safe to run on a repo that already has content: it only ADDS files that are missing from
# the repo. It never overwrites or deletes anything that is already there.
#
# Usage:   bash publish.sh                    add only the files the repo is missing
#          OVERWRITE=1 bash publish.sh       also replace files that already exist with the ones
#                                            in this folder (use this to apply an
#                                            updated zip over the files already in the repo)
# Needs:   git, and a way to push (personal access token over HTTPS, or an SSH key).
#          The repo must already exist: github.com/Ghost-Protocol-Lab/.github (public, empty is fine).
# Option:  REPO_URL=git@github.com:Ghost-Protocol-Lab/.github.git bash publish.sh     (use SSH instead)
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/Ghost-Protocol-Lab/.github.git}"
BRANCH="${BRANCH:-main}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Safety check: make sure this is the complete folder, not a partial copy.
if [ ! -f "$here/profile/README.md" ] || [ ! -f "$here/docs/index.html" ]; then
  echo "STOP: this folder is missing profile/README.md or docs/index.html (it was probably copied only partly)." >&2
  echo "Extract the zip again into a NEW empty folder with:  unzip Ghost-Protocol-Lab-profile.zip -d fresh" >&2
  echo "then run this script from fresh/Ghost-Protocol-Lab-profile. Check with:  ls -A   (you should see profile, docs and .gitignore)" >&2
  exit 1
fi

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

echo "==> Target: $REPO_URL (branch $BRANCH)"
echo "==> Fetching the repo (it must already exist on GitHub, it can be empty)..."
if ! git clone --quiet "$REPO_URL" "$work/repo" 2>"$work/clone.err"; then
  cat "$work/clone.err" >&2
  echo "Could not clone. Check the repo exists, the name is spelled exactly right, and you are signed in." >&2
  exit 1
fi
cd "$work/repo"
git checkout -q -B "$BRANCH"

# Use a throwaway identity only if you have none configured.
if ! git config --get user.email >/dev/null; then
  git config user.name "Ghost-Protocol-Lab"
  git config user.email "Ghost-Protocol-Lab@users.noreply.github.com"
fi

if [ "${OVERWRITE:-0}" = "1" ]; then
  echo "==> OVERWRITE=1: replacing existing files with the ones from this folder..."
  tar -C "$here" --exclude=./publish.sh --exclude=./.git --exclude='__pycache__' -cf - . \
    | tar -C "$work/repo" -xf -
else
  echo "==> Copying files that are missing from the repo (hidden folders included)..."
  tar -C "$here" --exclude=./publish.sh --exclude=./.git --exclude='__pycache__' -cf - . \
    | tar -C "$work/repo" --skip-old-files -xf -
fi

git add -A
if git diff --cached --quiet; then
  echo "==> Nothing to add: the repo already has every file."
  exit 0
fi

echo "==> Adding these files:"
git diff --cached --name-status | sed 's/^/    /'
git commit -q -m "Add organization profile and website"
echo "==> Pushing (a password prompt wants a personal access token, not your GitHub password)..."
git push -u origin "$BRANCH"
echo
echo "Done. Open https://github.com/Ghost-Protocol-Lab (hard-refresh with Ctrl+Shift+R) to see the profile. Then follow SETUP.md section 4 to put the website online."
