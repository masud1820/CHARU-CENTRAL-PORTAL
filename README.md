# CHARU Central Portal

Official central launchpad for the CHARU ecosystem.

## Current destinations

- CHARU Universal Platform — https://charu-universal-platform-1ds8.onrender.com
- CHARU Autonomous Voice AI — https://charu-autonomous-voice-ai-assistant.onrender.com
- বাংলা নিউজ চারু — https://bangla-news-charu.onrender.com

Only production URLs confirmed in project context are listed. Add additional apps after verifying their production URLs.

## Deploy on Cloudflare Pages (free static hosting)

1. In Cloudflare Dashboard, open Workers & Pages → Create → Pages → Connect to Git.
2. Select masud1820/CHARU-CENTRAL-PORTAL and branch main.
3. Choose None as the framework preset.
4. Leave Build command empty.
5. Set Build output directory to / (repository root).
6. Deploy. This is a static HTML page; no build step, secrets, database, or paid API is required.

The expected Pages hostname is charu-central-portal.pages.dev if Cloudflare makes that project name available. The hostname is not active until deployment succeeds.

## Design

- Responsive, mobile-first layout
- Bangla / English language switch
- Direct links open existing applications in a new tab
- No authentication or application data is stored by this portal
