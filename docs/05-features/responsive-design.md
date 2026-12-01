# Responsive Design

Tailwind default breakpoints are used (no custom screens): `sm` 640 px, `md` 768 px, `lg` 1024 px, `xl` 1280 px, `2xl` 1536 px.

| Width | Navigation | Layout |
|---|---|---|
| < 768 px (phones, Android/iOS browsers) | Fixed **bottom navigation** with safe-area padding (`env(safe-area-inset-bottom)`) | Single column; chat thread full-screen, app header hidden in chat |
| 768-1023 px (tablets) | **Icon rail** sidebar (80 px) | Chat becomes two-pane (list 260-320 px + thread) |
| ≥ 1024 px (laptops) | Full **sidebar** (256 px) with labels and unread count | Content max-width 6xl |
| ≥ 1280 px | as above | Chat list widens to 360 px |
| ≥ 1536 px (large displays) | as above | Content max-width 7xl |

Source: `components/AppShell.tsx`, `routes/_app/messages.tsx`. Height uses `100dvh` for mobile browser toolbars.

There is no native Android/iOS app; mobile users use the responsive web app. Manual cross-device testing is listed in [responsive-test-cases](../08-testing/responsive-test-cases.md) and has **not** been fully executed.
