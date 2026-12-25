# Privacy and Security

**Task:** CM-107 · **Status:** Approved (G1); local data handling implemented in Phase 5

- No accounts, analytics, advertising, cookies or third-party requests at runtime.
- Study data stays in the browser and leaves only in a file the learner exports.
- The host, GitHub Pages, receives ordinary web requests such as IP address and may log them. The app's privacy page says so.
- External links open only when tapped.
- Content Security Policy by meta tag: same-origin by default; no inline script beyond hashed build output.
- User text is rendered as text. Imports are validated.
- No secrets in the repository; a static site cannot hold one.
- Anyone with access to the unlocked device can read the data; backups are not encrypted, and the app says so at export.
- A future service or tracker needs owner approval first.
- Other sites on the same github.io address share this browser storage. See the [security audit](../testing/SECURITY_AUDIT.md).
