# Security Policy

## Supported versions
Security fixes are made for the latest release.

## Reporting a vulnerability
Please do not open a public issue. Use **Security → Report a vulnerability** on GitHub and include the Vitrail version, your Vivaldi and Windows version, the steps and the impact.

## Design notes
- Vitrail runs inside Vivaldi's own interface and has the same access as that interface. Install it only from this repository's releases.
- The installer changes `window.html` and `main.html` in Vivaldi's program folder (originals are kept as `*.vk-orig`), adds a scheduled task and registers the `vitrail-update:` and `vitrail-auto-*:` links for your user.
- Updates come only from this repository's releases and are checked against GitHub's SHA-256 digest of the download. This protects against damaged downloads, not against a compromised repository; the releases are not signed.
- No telemetry. On its own, Vitrail only asks GitHub for the latest release. Copying an image from the context menu loads that image again from its website.
