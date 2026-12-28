#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p dist/assets
cp index.html styles.css app.js avatars.js social-preview.png dist/
cp assets/*.svg assets/outfit.woff2 assets/outfit-license.txt dist/assets/
export CLOUDFLARE_ACCOUNT_ID=18bf08fb6e6d5ec5a7707832ed413239
npx --yes wrangler@4.177.0 pages deploy dist --project-name flip7-schmeling --branch main
