# StrigideX 3.5.1 • Start here
> Historical setup for a configured build. The example.invalid hosts in this copy are inactive. See [configuration](CONFIGURATION.md).

## Use my private workspace on two devices

Back up both devices first. In the desktop app, open Team reviews and sign in with your verified Teams email and password. On a phone or second computer, open https://review.example.invalid/ with the same Teams account.

Under Team reviews, select Enable automatic sync on the device with your current work. Wait for Synced, then enable it on the other device. Use Sync now to check immediately. Active devices check about every 20 seconds and after saves. Reconnect and sign back in to Teams after restarting the desktop app. Settings and PDF files stay local. Use a private OS profile and one open window per device.

If the two copies conflict, export a backup on both devices. Choosing a version replaces the other private workspace as a whole. Reconcile missing work before continuing. To switch to manual transfer, turn automatic sync off first. Use shared review rooms with separate accounts for teammates. Never share a password.

Open https://signin.example.invalid/ in a regular browser profile. Back up existing work first. If an older version appears, finish editing, save and accept Reload or close all app tabs and reopen. Keep site data.

## Install on a phone or computer

- On iPhone or iPad, use Safari → Share → Add to Home Screen → Add. Enable Open as Web App if offered.
- On Android, use Chrome → Install app or Add to Home screen.
- On desktop, use the Install app control in Chrome or Edge, or File → Add to Dock in recent Safari. If unavailable, use the site directly.
- Windows x64 needs WebView2. The EXE is unsigned. The universal macOS DMG contains an ad-hoc signed development build for Intel and Apple silicon. Drag StrigideX to Applications. Neither installer has been tested on physical hardware. If blocked, keep system protections enabled and use the website.

## Shared reviews

Open https://review.example.invalid/ and create a Teams account. Verify the email in the same browser. Use that verified email and password with Teams during fresh desktop setup or in Team reviews inside the app. Sign in again when a Teams session ends. Personal accounts and Teams accounts are separate.

Create a room and send its invite privately. Only share selected titles, abstracts and DOIs that you have permission to share. Keep decisions out of chat until unblinding. Unblinding is permanent. Keep this device and its site data until pending changes sync. Teams does not import your private vault or PDFs.

## Personal account

For both desktop and web, use Continue with email on the website, register with at least 12 characters and verify your email. Return in the same browser profile. Google is a web option. Desktop setup needs a verified email and password, including after an upgrade to this version. Use a private OS profile. After setup the desktop vault opens offline for anyone using that profile. Setup does not encrypt or separate desktop vaults. Browser startup needs connectivity to check the account.

## Move personal work between devices

1. Back up each device separately. Keep original PDFs. Do not clear site data.
2. On the device with current work, open Vault, connect the account if needed and choose Save to cloud. Check the result.
3. On the second device, use the same verified account and choose Open cloud copy. Confirm only after checking the preview. This replaces that workspace. PDFs remain local.
4. Work on one device at a time. Save before switching. If revisions conflict or the service is unavailable, export local changes before opening another copy. This is manual transfer, with no live merging.

## Review

Open Atlas → Review progress to choose a project. Use J and K to move, I to include, M for maybe, E to choose an exclusion reason and U to undo. Import PubMed .nbib through Library. Type “evidence” followed by a topic in Ask Strix to see matching excerpts. Check the full source yourself.
