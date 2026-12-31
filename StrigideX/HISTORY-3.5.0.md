# StrigideX 3.5.0 · Teams connection · 28 December 2026

The personal site and desktop apps now include Team reviews from Home and navigation. New desktop setup can verify either account. Teams has its own in-memory session in the personal app. Existing personal accounts, local storage and manual transfer still use their existing paths. Use the Teams site for registration. Do not apply either migration directory to an existing deployment. The Teams server snapshot is in teams-service, a separate project.

## Verification

- Chromium with intercepted auth and project API at 360, 1440 and emulated desktop 1280. Passed sign-in, room, offline discussion retry and voting. The 100-event synthetic burst generated zero extra requests in the test.
- Passed emulated enrollment, restart, screening, intercepted profile transfer, deferred update, NBIB, duplicate skip, navigation and undo on 10,000 references.
- 136 layout samples across 17 screens and eight sizes with bundled examples. No flagged overflow, missing labels or small targets in the sampled controls. The initial Tab assertion failed with implicit focus. Explicit focus on New Project passed Tab navigation and Enter/Escape dialog checks. Initial focus remains unverified.
- Windows x64 NSIS payload matched the release binary. Universal macOS development disk image passed extraction and HFS byte comparison. No native installation or sign-in test.
- Published the personal web build and verified login.js, client.js and sw.js. The previous Supabase project was left unchanged.

## Before broader use

Test real accounts on separate devices, invitation redemption, access removal, chat reconnection and blind screening. Google for Teams is disabled. Verify email delivery before inviting a group. Keep backups and retain PDFs locally. Personal changes are not automatically replicated. No paid services added.
