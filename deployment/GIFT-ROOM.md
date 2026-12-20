# Gift Room preview

Only the protected `feature/gift-room` preview should receive these settings. Do not edit the Gmail project, V1 production variables, deployment protection or firewall. No billing or other accounts are needed.

## One owner setup

1. Create a **new standalone project** at [Google Apps Script](https://script.google.com/home). Only the owner should have editor access. Replace its sample code with the full [GiftVault.gs](./GiftVault.gs) and save. It needs Script Properties, not Gmail or Drive access.
2. Generate **two different** private 64-character hexadecimal strings. Use a password manager with a random 64-character alphabet of `0123456789abcdef` or run `openssl rand -hex 32` twice in a trusted local terminal. Save both in a password manager, never in Git, chat, screenshots, logs or public Vite settings.
3. Under Apps Script → Project Settings → Script properties add **GIFT_SIGNING_KEY** with the first value. Do not put the second value in Google. Deploy → New deployment → Web app → Execute as Me → Who has access Anyone. Only do this on the separate gift project. The public entry point accepts signed requests only. Copy the deployed web app URL ending in `/exec`.
4. In Vercel → Moyin-Portfolio-Website → Settings → Environment Variables, select **Preview** and **feature/gift-room** only. Add sensitive variables **GIFT_SCRIPT_URL** (the deployed URL), **GIFT_SIGNING_KEY** (the first value) and **GIFT_OWNER_KEY** (the second). No VITE_ prefix. Keep the owner key private. Redeploy only that protected branch preview to pick up the new values.
5. Open the protected preview on a trusted device. Use the footer **Gift Room** link or go to `/gift-room`. Choose a gift, personalize and send one test message. Under **Explore → Vault**, use the second key. Check the one unopened record, date, note and finish. Open, unwrap, then unlock again to verify the opened flag. Check favorite, archive, restore and confirmed deletion. Close the vault and use Lock & exit after viewing. A lost response can be retried in the same review screen without creating another record. Editing or refreshing creates a new ID.

## Limits and privacy

The Vercel API validates each gift and separately authenticates vault actions. Requests to Apps Script are signed with SHA-256 HMAC over the exact UTF-8 payload, with a 60-second validity window and a per-request nonce checked on responses. Script Properties retain each record, a content digest and a keyed visitor fingerprint for throttling. Deleting replaces the entire row with a timestamp under the same ID to prevent replay. Owners can read the data in the private script, so keep its editor list restricted. Never put sensitive financial or medical information in gift messages.

This small personal vault uses free Google quotas. The application limits new deliveries to 6 per visitor fingerprint and 45 total in a rolling hour, and stops writes near the Script Properties storage ceiling. Archived gifts still use space. Delete unneeded gifts to reclaim space. This is not unlimited storage or DDoS protection. Rotate a compromised owner key in the branch environment and retire affected old preview access before relying on a replacement.

Optional public settings **VITE_GIFT_PAYMENT_URL** (a public HTTPS payment link) and **VITE_GIFT_HANDLE** (a public handle) are deliberately excluded by default. These become public build content. The QR encodes the link if set, otherwise the handle as plain text. No payment processing or verification occurs. The sponsorship link uses the existing portfolio email.

## Assets and tests

- Original procedural geometry, shaders via Three.js standard materials, procedural canvas textures and synthesized sound effects. The coupe is an independent interpretation, not a licensed model or endorsement. No engine recording, commercial game files or sampled performances were used.
- [Earth land outlines](https://www.naturalearthdata.com/about/terms-of-use/) are public-domain Natural Earth at 1:50m via world-atlas land-50m, rasterized locally into gift-earth.webp. See [world-atlas license](../client/src/gifts/world-atlas-LICENSE.txt).
- Three.js and its examples (MIT), qrcode.react (ISC) including Project Nayuki QR Code Generator (MIT). [Distribution notices](../client/public/gift-licenses.txt). Uses the existing portfolio fonts and icons.
- Run `npm run check`, `npm test` and `npm run build`. Use `npx vite preview` and pass its local URL to `python tests/gifts.py http://127.0.0.1:4173/` with Playwright and Chromium available. This test exercises the no-WebGL path with offline submissions. The API test runs the real script against local Google service substitutes. Neither verifies a live mailbox or vault.
