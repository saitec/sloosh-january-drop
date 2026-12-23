#!/bin/sh
# The site with earnings = the public site + three tags. Links the shared files so there is one copy of everything.
cd "$(dirname "$0")/site" || exit 1
for f in ../../spaces-remix/site/*; do b=$(basename "$f"); [ "$b" = index.html ] || [ -e "$b" ] || ln -s "$f" "$b"; done
sed -e 's#<script defer src="app.js"></script>#<script defer src="earn.js"></script>\n<script defer src="app.js"></script>#' -e 's#</head>#<link rel="stylesheet" href="earn.css">\n</head>#' ../../spaces-remix/site/index.html > index.html
