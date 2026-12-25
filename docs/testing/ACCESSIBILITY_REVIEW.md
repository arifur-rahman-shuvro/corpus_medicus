# Accessibility review (CM-802), 2026-12-25

Target: WCAG 2.2 AA. Checked in desktop Chrome, including phone emulation. **This is not a conformance claim:** no screen reader or real device was used.

## Checked by the test suite on every built page

- axe rules, including best practice.
- No sideways scrolling at 320 px, with wide text spacing (1.4.12) or with text at twice the size.
- Buttons, fields and links outside sentences at least 44 px high.
- Keyboard walk: every stop shows focus and is not wholly hidden by the navigation (2.4.7, 2.4.11).

## Found and fixed

| Finding | Severity | Fix |
|---|---|---|
| The phone's bottom bar could hide the focused item | High | Scroll padding |
| A zoomed picture or map could only be moved by dragging or keys (2.5.7) | High | Move buttons |
| Large text pushed some pages sideways | Medium | Words and table cells may break; bottom bar labels stop growing |
| Footer and some list links were small targets | Low | Taller links |
| Heading levels skipped on two demo pages | Low | Corrected |

The older overflow tests compared against a width that a phone browser enlarges, so they could not fail on phones. They now compare against the set width.

## Known gaps

- Labels in the bottom bar do not grow to 200%; the list opened by "More" repeats those links in text that does grow.
- Not checked: TalkBack, VoiceOver or desktop screen readers; real phones; browser zoom on iPhone; reading order by ear; plain-language review.
- States reached only by interaction are covered by each feature's own axe checks, not by the page-wide checks above.

## Owner check on an Android phone

1. Settings, Accessibility, TalkBack: turn on. Open the demo pages and swipe through; every button should say what it does.
2. Turn TalkBack off. Settings, Display, Font size: largest. Nothing should be cut off or scroll sideways.
