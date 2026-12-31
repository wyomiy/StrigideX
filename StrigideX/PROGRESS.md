# StrigideX 3.5.1 · 28 December 2026

Teams website and desktop apps now share the opt-in private device sync engine in shared/device.js. Run python build.py to regenerate both clients. pair.py applies the same module to teams-service/base.js and to the legacy-compatible client. The original personal site and Supabase configuration were left unchanged. Do not reapply migrations.

## Behavior

Sign into Teams and enable automatic sync on each device under Team reviews. The engine saves locally, checks revisions on foreground and reconnect, and checks approximately every 20 seconds in active windows. It uses the existing private Teams table, merges independent ID-based changes, and stops on competing edits. Whole-version choices need explicit confirmation. Keep backups. Shared rooms use separate Realtime channels, with a 12-second fallback when disconnected. No new dependencies.

## Verification

- Two independent Chromium profiles, instrumented actual clients and intercepted API. tests/simultaneous.py passed desktop to Teams website, independent changes across an offline period, retry, same-note conflict and explicit resolution. A timing-sensitive assertion was replaced with a wait on UI status under CSP.
- Room login, offline chat, voting, burst handling, transfer, local screening, update and layout checks passed in Chromium during development. The 136 layout cases cover existing workspace routes. No certification or physical device tests.
- Teams production web assets matched deployed files. Windows installer payload matched release binary. macOS image round-tripped and passed archive checks. No native launch or production account testing.

## Limits

Desktop Teams login is memory-only. Use one window per device and a private OS profile. No shared PDFs or simultaneous character-level editing. Private snapshots have size limits and contain profile, history and notes. Edits to incompatible lists or one record can require choosing a version of the whole workspace. Export both copies first. Browser and operating system settings remain local.
