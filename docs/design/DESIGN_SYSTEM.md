# Design System, Accessibility and Performance

**Task:** CM-108 · **Status:** Proposed (G1)

## Character

Calm, clear, scientific. Content first; no decorative motion or statistics.

## Colour tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| bg | #FFFFFF | #0F1417 | page |
| surface | #F4F6F7 | #192126 | cards, bars |
| text | #172026 | #E8EEF1 | body |
| text-muted | #51606A | #A9B7BF | secondary |
| primary | #0B6170 | #6CC9D8 | links, actions |
| on-primary | #FFFFFF | #08272D | text on primary |
| border-strong | #6E7D86 | #74858F | input edges |
| success | #1E6B3A | #7FD19B | with icon |
| warning | #7A4E00 | #E8BD66 | with icon |
| danger | #A12622 | #FF9C97 | with icon |

Colour is never the only signal. Contrast is checked in CI.

## Type, space, layout

Body text uses the system font stack; headings use self-hosted Plus Jakarta Sans (Latin file about 26 KB). Body 16 px minimum, line height 1.6, reading width about 70 characters. Scale 14, 16, 18, 22, 28 px. Spacing 4, 8, 12, 16, 24, 32, 48. Radius 12 and 16. Cards are white on a tinted page with a soft border and shadow; inputs and buttons keep the stronger border.

| Width | Navigation |
|---|---|
| under 768 px | bottom bar (Home, Library, Search, Revise, More) with a drawer |
| 768–1199 px | rail |
| 1200 px and up | sidebar, optional context panel |

## Meaning colours, icons and lesson layout

- `--secondary` marks clinical pearls, `--info` key points and notes, `--warning` common mistakes, `--danger` safety warnings. Each box also says what it is in words.
- Each box has its own tint (`--tint-*`). Type steps: `--t-sm`, 1rem, `--t-md`, `--t-lg`, `--t-xl`. Lesson text is at most `--measure` (68 characters) wide.
- Icons are Lucide (`src/components/ui/Icon.astro`), decorative, always beside a text label.
- Shell: grouped menu (collapsible from 75rem), top bar with Quick find and theme switch. Shared parts are shown at `/design/`.
- Home has a title band, then Today, then section tiles (two across on a phone). Answer choices are full-width rows.
- Lesson page: breadcrumb, title, key points, contents, text. From 62rem, contents and connections sit in a column beside the text.

## Components and states

Every component defines default, hover, focus, active, disabled, loading, empty and error. Errors say what happened and what to do.

## Visual Learning Studio

Shared workspace: diagram beside explanation (stacked on phones), hotspots, layers, zoom and pan, synchronised labels, step playback, before/after, timeline, annotations, recall mode, full screen. A topic uses only the patterns its objective needs.

## Accessibility (WCAG 2.2 AA)

Semantic HTML and landmarks; skip link; visible focus; full keyboard use; touch targets 44 px (never under 24); text contrast 4.5:1, large text and controls 3:1; 200% zoom and 320 px width without loss; reduced motion honoured; forms labelled; charts, diagrams and 3D have text or table equivalents. Manual checks: keyboard, TalkBack on Android, and one desktop screen reader before release.

## Browsers

Current and previous major versions of Chrome, Edge, Firefox and Safari, including Chrome on Android and Safari on iOS. Claimed only for those actually tested.

## Budgets

| Measure | Budget |
|---|---|
| LCP, mid-range Android, slow 4G | ≤ 2.5 s |
| INP | ≤ 200 ms |
| CLS | ≤ 0.1 |
| JavaScript per reading page, gzip | ≤ 100 KB |
| CSS, gzip | ≤ 40 KB |
| First visit total, without opt-in media | ≤ 500 KB |
| Published site | warn at 600 MB |

Heavy libraries load only where used.
