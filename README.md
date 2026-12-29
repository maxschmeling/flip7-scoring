# Flip 7 Scoreboard

A touch-friendly scorekeeper for game night. The scoreboard shows players in
rank order and their progress toward 200 points.

## Add to an iPhone Home Screen

Open [Flip 7](https://flip7.schmeling.family/) in Safari, tap **Share** and choose
**Add to Home Screen**. If needed, tap **More** to see the option.
Leave **Open as Web App** on if shown, then tap **Add**.
Start your next game from the **Flip 7** icon. Safari and the Home Screen app
[store scores and saved players separately](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/#web-apps).

## Run locally
Open `index.html` in your browser. Keep the CSS, scripts and `assets/` folder
beside it. The app uses local artwork and a bundled [Outfit font](assets/outfit-license.txt).
No build or account is required.

## Keep score

1. Choose the lineup. Tap an avatar to change it, type a name or keep the default,
   then select **Start game**. Use **Edit players** to rename players or add someone
   mid-game. Players with recorded scores stay on the board.
2. Tap **Add scores** below the standings. Each row shows the player's saved total
   and a field for the round. Type a score or use the + and − buttons to adjust it.
   For **Flip 7 With a Vengeance**, type a negative score or tap − to go below zero.
   Press Enter to move to the next field. Blank scores count as zero.
3. **Save round** returns to the updated standings. **Round history** lists saved
   rounds, including all-zero rounds. Tap a round to correct a score, then tap
   **Save changes** to update the standings.
4. The highest total wins once someone reaches 200. If the leaders tie, play another
   round. **Play again** lets you keep the lineup or start over with new players.

When you start a game or save a lineup, this browser remembers the names you
entered and their avatars. Tap a name under **Saved players** to add it to a new
lineup. Tap again to deselect it. To forget a name, choose **Manage** and tap
the name. This leaves the lineup and scores intact.

The book button opens the scoring guide. Sound effects are off by default.
Card and score animations respect the device's reduced-motion setting.
Unfinished rounds are saved locally and only count toward standings after you save
the round. After a reload, tap **Resume round** or select a draft in **Round history**.
**Cancel** discards the open round's pending edits and returns to the standings.

## Hosting

[Production](https://flip7-schmeling.pages.dev) runs exclusively on Cloudflare Pages
in the `flip7-schmeling` project under Max Schmeling. GitHub Pages is disabled.

Push to `main` to publish. Cloudflare's GitHub integration runs `sh build.sh`
and deploys `dist/` with the framework preset set to None. The build copies the
static site and local assets without installing dependencies. Automatic preview
deployments are off for other branches.

Check the **Cloudflare Pages** status on the GitHub commit for the build result
and a link to the deployment details. A failed build leaves the previous
production release live.

For a manual deployment, run `sh deploy.sh` after authenticating Wrangler
with `npx wrangler@4.177.0 login` or supplying `CLOUDFLARE_API_TOKEN` in the environment.
The script runs the same build and uploads `dist/` to Cloudflare.

The 1200×630 sharing image is `social-preview.png`. Its editable source,
`social-preview.svg`, uses the local font and card back. Open Graph and Twitter
metadata use the Pages origin.

The Home Screen artwork is in `app-icon.svg`. After editing it, export opaque
square PNGs at 180px (`apple-touch-icon.png`), 192px (`assets/icon-192.png`)
and 512px (`assets/icon-512.png`). The build copies these files as-is.

Namecheap retains authoritative DNS for `schmeling.family`. The `flip7` CNAME
must point to `flip7-schmeling.pages.dev` and the custom domain must also be
attached to the Pages project. Do not change apex, mail records, or nameservers.

Scores and saved players are stored only in the current browser's localStorage. They do not sync
between devices or migrate automatically from the
[former GitHub Pages origin](https://maxschmeling.github.io/flip7-scoring/).
