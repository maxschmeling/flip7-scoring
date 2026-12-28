# Flip 7 Scoreboard

A touch-friendly scorekeeper for game night. The scoreboard shows standings beside
score entry on tablets and larger screens. On phones, score entry comes first.

## Run locally
Open `index.html` in your browser. Keep the CSS, scripts and `assets/` folder
beside it. The app uses local artwork and a bundled [Outfit font](assets/outfit-license.txt).
No build or account is required.

## Keep score

1. Choose the lineup. Tap an avatar to change it, type a name or keep the default,
   then select **Start game**. Use **Edit players** to rename players or add someone
   mid-game. Players with recorded scores stay on the board.
2. Enter each round's points. Tap a score to replace it, use the + and − buttons for
   corrections, or press Enter to move to the next field. Blank scores count as zero.
3. **Save round** updates the standings and moves to the next unscored round.
   Check marks in **Round history** include all-zero rounds. Select a saved round
   to make a correction. Saving an edit keeps that round open.
4. The highest total wins once someone reaches 200. If the leaders tie, play another
   round. **Play again** lets you keep the lineup or start over with new players.

When you start a game or save a lineup, this browser remembers the names you
entered and their avatars. Tap a name under **Saved players** to add it to a new
lineup. Tap again to deselect it. To forget a name, choose **Manage** and tap
the name. This leaves the lineup and scores intact.

The book button opens the scoring guide. Sound effects are off by default.
Card and score animations respect the device's reduced-motion setting.
Unfinished rounds are saved locally and only count toward standings after you save
the round. **Cancel** discards that round's pending edits.

## Hosting

Production: https://flip7-schmeling.pages.dev

Cloudflare Pages project: `flip7-schmeling` (account: Max Schmeling).
Custom domain (DNS setup pending): https://flip7.schmeling.family

Deploy the current checkout with `sh deploy.sh` after authenticating Wrangler
(`npx wrangler@4.177.0 login`) or supplying `CLOUDFLARE_API_TOKEN` in the environment.
The script copies the page, stylesheet, scripts, local assets and sharing image
to `dist/` and uploads that directory.
Deployments are manual; pushing to GitHub does not redeploy Cloudflare.

The 1200×630 sharing image is `social-preview.png` (editable source:
`social-preview.svg`, which uses the local font and card back). Open Graph and Twitter metadata use the live Pages origin
so previews work while the custom domain's DNS is unresolved.

Namecheap retains authoritative DNS for `schmeling.family`. The `flip7` CNAME
must point to `flip7-schmeling.pages.dev`; the custom domain must also be attached
to the Pages project. Do not change apex, mail records, or nameservers.

Scores and saved players are stored only in the current browser's localStorage. They do not sync
between devices or migrate automatically from the
[former GitHub Pages origin](https://maxschmeling.github.io/flip7-scoring/).
