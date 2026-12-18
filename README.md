# Low Maintenance Millionheir Launch Kit

A guided app (launchkit.millionheir.co) that walks a buyer through building her low-ticket funnel in one long weekend: her Flagship Offer, her Fast Win Product and her Freeze-the-Scroll Ad Set, in 14 steps plus a brand kit. Each step has Robyn-Ann's video, a few questions, and an AI draft in the buyer's own voice. It ends with the Millionheir Map (a PDF of everything) and the MILLIONHEIR Membership invitation.

## How it works
- `public/` is the app buyers see. `public/steps.js` holds every step's questions, finish lines and tool guides; `public/config.js` holds the video IDs and membership link.
- `netlify/edge-functions/kit/index.js` checks the access code and talks to Claude. The API key never reaches the browser.
- `netlify/edge-functions/kit/prompts.js` holds the voice guide and what each step writes (edit this to refine the drafts).
- Buyers' answers and drafts are saved only in their own browser. They can download a backup from the menu to move devices. Nothing is stored on the server.

## Netlify settings (Project configuration → Environment variables)
| Key | Value |
| --- | --- |
| `ANTHROPIC_API_KEY` | Your Claude Console API key (mark it secret) |
| `LAUNCH_PASSCODE` | The access code buyers get in their purchase email (not case-sensitive) |
| `IVOREY_API_TOKEN` | Optional. Same Ivorey Private Integration token as the ATM. Each sign-in is tagged `launch kit` in Ivorey |
| `IVOREY_LOCATION_ID` | Optional. Defaults to `JVSm1L9bFljXu1wiHwjb` |

Tip: the purchase email can link to `https://launchkit.millionheir.co/?code=YOURCODE` so the code fills in for them.

## Easy edits
- Welcome video: paste its YouTube ID into `public/config.js` (`welcome`).
- Brand serif: add `EditorsNote-Regular.woff2` and `EditorsNote-Italic.woff2` to `public/fonts/` (until then, Cormorant Garamond is used).
