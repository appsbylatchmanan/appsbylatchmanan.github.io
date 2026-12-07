# appsbylatchmanan.github.io

The website for Apps by Latchmanan: the home page, the studio pages and a site for each app.

Live at <https://appsbylatchmanan.github.io/>

| Folder | Site | Pages |
|---|---|---|
| (root) | Apps by Latchmanan | Home (with About us), Website privacy, Accessibility, Disclaimer, Copyright, Feedback. |
| `mylittlesteps/` | My Little Steps, a step counter for iPhone and Apple Watch | Home, Support, Privacy, Accessibility, Feedback |
| `snapquest/` | SnapQuest, team photo challenges and dares for iPhone | Home, Support, Privacy, Community rules, Feedback |
| `datekeep/` | DateKeep, countdowns, anniversaries and days since for iPhone and Apple Watch | Home, Support, Privacy, Accessibility, Feedback |

- Plain HTML served by GitHub Pages. No outside fonts. Google Tag Manager (GTM-KXF9L2VF, for Google Analytics) loads only after a visitor presses Accept in the cookie choice (`assets/consent.js`); Decline loads nothing from Google.
- Look and rules: ALDS 2, the Apps by Latchmanan Design System, built on Google's Material Design 3 (M3 Expressive) tokens from m3.material.io.
- Layout follows MD3 breakpoints: navigation bar on phones (under 600px), navigation rail on tablets (600–1199px), expanded navigation rail on desktops (1200px and up).
- Fonts and icons are self-hosted: Roboto Flex (SIL Open Font License, `assets/fonts/RobotoFlex-OFL.txt`) and Material Symbols Rounded (Apache 2.0), inlined as SVG.
- `assets/site.css` is the one stylesheet for every page. It is generated from ALDS. Change ALDS, then regenerate this file. Do not edit it by hand.
- To add an app, add a folder for it here.

## Security, privacy and battery

- Every page carries a Content Security Policy (`<meta http-equiv="Content-Security-Policy">`): only this site's own scripts, styles, fonts and images load; the only allowed frame is the Google Form on the feedback pages. No inline scripts or `style=""` attributes are allowed.
- `assets/site.js` is the only script: footer year, the app bar tint (an IntersectionObserver, so nothing runs while scrolling) and keeping the current app tab in view. No timers, no network requests, no cookies, no analytics. `assets/consent.js` is the only other script: the cookie choice and Google Tag Manager.
- Embedded Google Forms are sandboxed. Links that open a new window use `rel="noopener"`. Referrer policy: `strict-origin-when-cross-origin`.

## Tests

End-to-end tests (Playwright + axe-core) are in `tests/`. On a Mac:

```
cd tests
npm install
npx playwright install chromium
npm test
```

They check every page on desktop (light and dark), tablet and phone: security rules, sitemap, links, navigation, app tabs, FAQs, feedback forms, skip link, keyboard focus, tap targets, Reduce Motion, 200% text, light/dark mode, page weight and axe (WCAG 2.2 AA) with 0 issues allowed. Run them before every publish.
