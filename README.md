[README.md](https://github.com/user-attachments/files/37057840/README.md)
# StrigideX

**Screen research papers with a team** · 3.5.1 · Development preview

Compare screening decisions, record exclusion reasons and recover from conflicting edits after working offline.

![StrigideX interface preview](preview.png)

## Try it

Run `python build.py` and open `desktop/ui/index.html` in a desktop browser. Choose **Load examples** to explore a fictional review.

**Cloud configuration is disabled in this copy.** See [configuration](CONFIGURATION.md). The original installation and verification notes describe a configured build.

## A useful first test

Edit one note on two offline clients. Confirm that reconnecting preserves both versions until a reviewer chooses one.

Run `python tests/simultaneous.py` with Playwright and CHROME set to a Chromium executable.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Release notes and roadmap](MILESTONES.md)

**License** · MIT declared in desktop/Cargo.toml. Repository-wide terms pending.

## Source notes

These notes describe the original build. Installers and raw build logs are excluded from this repository snapshot.

# StrigideX 3.5.1
See INSTALL.md for first use and PROGRESS.md for verification and limitations.

Run python build.py to generate online and desktop/ui from shared. Keep the included online icons, manifest and card. The auth entry is extracted at build time. Run node --check on online/login.js, online/client.js and desktop/ui/client.js after any changes. Serve online at an HTTPS root, with a matching Supabase redirect if changing domains. Only the publishable key belongs in the client.

For frontend checks install Python Playwright with Chromium and run each tests/*.py in isolation. Set CHROME for an existing browser. Run tests/measure.sh with CHROME_PATH and LIGHTHOUSE pointing at Chromium and the Lighthouse 12.8.2 CLI and an absolute JSON output path. The install test regenerates the share card.

Windows builds from desktop with Cargo release using the x86_64-pc-windows-gnu target and NSIS installer.nsi. Pass -DOUTDIR pointing at the Cargo target directory. For macOS use Tauri 2 on a Mac with both Rust Apple targets, build for universal-apple-darwin and select dmg. This is an alternate native build path. The supplied DMG was assembled by cross-compilation with external signing and disk tools. Those toolchains are not included.
