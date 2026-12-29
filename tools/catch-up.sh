#!/bin/sh
# For a branch started before the folders moved on 29 December 2026.
# Switch to your branch, then: sh tools/catch-up.sh   (or: git show origin/main:tools/catch-up.sh | sh)
set -e
cd "$(git rev-parse --show-toplevel)"
stop() { echo "$1"; exit 1; }
[ -z "$(git status --porcelain --untracked-files=no)" ] || stop "Save your work in a commit first."
[ "$(git branch --show-current)" != main ] || stop "Switch to your own branch first."
# merge; if only the front README clashes, keep main's, because it was rewritten
join() {
  git merge -q --no-edit "$1" && return
  git diff --name-only --diff-filter=U | grep -qx README.md && git checkout -q --theirs README.md && git add README.md && echo "Kept the new README. Put your part of the old one in drops/2027-01-january/README.md."
  [ -z "$(git diff --name-only --diff-filter=U)" ] || { git diff --name-only --diff-filter=U; stop "Both sides changed these. Fix them, commit, and run this again."; }
  git commit -q --no-edit
}
main=$(git rev-parse "${MAIN:-origin/main}")
moved=$(git log "$main" -1 --format=%H --grep='^Move every piece into features, drops and lab$')
[ -n "$moved" ] || stop "Run git fetch origin main first."
if ! git merge-base --is-ancestor "$moved" HEAD; then
  # 1. everything on main from before the move
  join "$moved^"
  # 2. the same move on your branch. Any folder of yours that main never had goes to features
  mkdir -p features drops/2027-01-january lab
  git mv home website; git mv critters-lab lab/critters; git mv pictures drops/2027-01-january/pictures
  for d in $(git ls-tree -d --name-only HEAD); do case $d in home|critters-lab|pictures|.github) ;; *) git mv "$d" "features/$d" ;; esac; done
  git reset -q --hard "$(git commit-tree "$(git write-tree)" -p HEAD -p "$moved" -m 'Move this branch to the new folders')"
fi
# 3. everything after the move
join "$main"
echo "Caught up."
