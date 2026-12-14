# Jmars Apps

Static landing page for published Jmars iOS and tvOS beta applications.

The page reads the existing public catalogs at runtime:

- iPhone and iPad: <https://jmargocubs.github.io/feather-apps/source.json>
- Apple TV: <https://jmargocubs.github.io/feather-apps/tvos-source.json>

It does not copy or publish feed files, app source, or IPA assets. Direct download links and catalog links are rendered from the live feed metadata. Release notes are fetched on demand from the GitHub Releases API based on each feed's current download URL. Keeping the source feed URLs and their hosting repository unchanged preserves existing compatible clients.

The seasonal winter theme is CSS-only decoration around the unchanged live catalog. Visitors can switch to the classic look with the header control. To retire the seasonal theme after the holidays, set `SEASONAL_THEME_ENABLED` to `false` in `theme.js`; the site then uses the classic appearance and hides the toggle. Snow and light animations are suppressed for users who request reduced motion.

Referral cards are managed in `referrals.js`. The page discloses that the owner may receive referral rewards; review offer details and service terms before changing those entries.

## Local check

```sh
node --test tests/*.test.mjs
```

The GitHub Pages workflow runs the tests and deploys this static directory on pushes to `main`.
