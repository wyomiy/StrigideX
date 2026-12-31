# Contributing to StrigideX

Run `python build.py` and open `desktop/ui/index.html` in a desktop browser. Choose **Load examples** to explore a fictional review.

**Cloud configuration is disabled in this copy.** See [configuration](CONFIGURATION.md). The original installation and verification notes describe a configured build.

## Reproduce an issue

Edit one note on two offline clients. Confirm that reconnecting preserves both versions until a reviewer chooses one.

Use a minimal fictional example. Include the build, operating system, steps, expected result and observed result. Check for an existing report before opening a duplicate. Follow [private reporting](SECURITY.md) for sensitive findings.

## Verify a change

Run `python tests/simultaneous.py` with Playwright and CHROME set to a Chromium executable.

Keep each pull request focused on one behavior. Add a regression test when practical, list platforms tested and explain any storage changes or rollback steps. Include before and after screenshots for visible changes. Only submit work you have permission to share.
