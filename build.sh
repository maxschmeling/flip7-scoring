#!/bin/sh
set -eu
cd "$(dirname "$0")"

# Only the files needed by the scoreboard belong in the Pages artifact.
mkdir -p dist/assets
cp index.html styles.css app.js avatars.js social-preview.png dist/
cp assets/back.svg assets/deck.svg assets/mark.svg assets/outfit.woff2 assets/outfit-license.txt dist/assets/
