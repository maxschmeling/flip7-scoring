# Flip 7 Scoreboard

Simple web scoreboard for Flip 7.

## Features
- Player score tracking
- Progress bars toward 200 points
- Leader highlighting
- Winner animation (crown + confetti)
- LocalStorage persistence
- Zero scores clear on focus and return if left blank
- Saving a new round advances to the next unscored round; editing stays put
- Round history marks saved rounds (including all-zero rounds) and opens them for editing
- iPad-first layout with standings beside score entry, scoring-first phone layout, and 48px touch controls
- Matching navy/mint card artwork, player setup screen, and reduced-motion support

## Run locally
Open `index.html` in your browser.

## Hosting

Production: https://flip7-schmeling.pages.dev

Cloudflare Pages project: `flip7-schmeling` (account: Max Schmeling).
Custom domain (DNS setup pending): https://flip7.schmeling.family

Deploy the current checkout with `sh deploy.sh` after authenticating Wrangler
(`npx wrangler@4.177.0 login`) or supplying `CLOUDFLARE_API_TOKEN` in the environment.
The script uploads only `index.html` and `social-preview.png`, not repository files or credentials.
Deployments are manual; pushing to GitHub does not redeploy Cloudflare.

The 1200×630 sharing image is `social-preview.png` (editable source:
`social-preview.svg`). Open Graph and Twitter metadata use the live Pages origin
so previews work while the custom domain's DNS is unresolved.

Namecheap retains authoritative DNS for `schmeling.family`. The `flip7` CNAME
must point to `flip7-schmeling.pages.dev`; the custom domain must also be attached
to the Pages project. Do not change apex, mail records, or nameservers.

Scores are stored only in the current browser's localStorage. They do not sync
between devices or migrate automatically from the former GitHub Pages origin:
https://maxschmeling.github.io/flip7-scoring/
