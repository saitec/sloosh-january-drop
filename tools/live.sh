#!/usr/bin/env bash
# Puts the new site and the film course on GitHub Pages: one new commit on the gh-pages branch, never a force-push.
# Run from anywhere in the repo: sh tools/live.sh. Add --look to build the folder and stop.
set -euo pipefail
root=$(git rev-parse --show-toplevel); cd "$root"
[ -z "$(git status --porcelain -- website features/film-course/site)" ] || [ "${1:-}" = --look ] || { echo "Commit your changes first"; exit 1; }
out=$(mktemp -d)
cp -r website/. "$out/"; mkdir -p "$out/film-course"; cp -r features/film-course/site/. "$out/film-course/"; touch "$out/.nojekyll"
# A preview: it shows the One idea / Explore switch, and search engines are asked to leave it alone.
sed -i.bak -e 's/<html /<html data-preview /' -e 's#<title>#<meta name="robots" content="noindex"><title>#' "$out/index.html"; rm "$out/index.html.bak"
cp "$out/index.html" "$out/404.html"
grep -q 'data-preview' "$out/index.html" && grep -q 'noindex' "$out/index.html" || { echo "website/index.html changed shape. Look at the sed lines in tools/live.sh"; exit 1; }
[ "${1:-}" != --look ] || { echo "$out"; exit 0; }
export GIT_INDEX_FILE=$(mktemp -u); git --work-tree="$out" add -A -f .; tree=$(git write-tree); unset GIT_INDEX_FILE
say="Site from $(git rev-parse --short HEAD)"
if git fetch -q origin gh-pages 2>/dev/null; then
  was=$(git rev-parse FETCH_HEAD); [ "$(git rev-parse "$was^{tree}")" != "$tree" ] || { echo "Already live"; exit 0; }
  new=$(git commit-tree "$tree" -p "$was" -m "$say")
else new=$(git commit-tree "$tree" -m "$say"); fi
git push origin "$new:refs/heads/gh-pages"
