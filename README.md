# Jmars Apps

Static landing page for current Jmars iOS and tvOS beta applications.

The page reads the existing public catalogs at runtime and lists only the active Kyro X, InfraForge, Zepzi, and Sunny Meadow apps. Retired migration tools and experimental builds stay available in the original feeds but are not shown here.

- iPhone and iPad: <https://jmargocubs.github.io/feather-apps/source.json>
- Apple TV: <https://jmargocubs.github.io/feather-apps/tvos-source.json>

It does not copy or publish feed files, app source, or IPA assets. Direct download links and catalog links are rendered from the live feed metadata. Release notes are fetched on demand from the GitHub Releases API based on each feed's current download URL. Keeping the source feed URLs and their hosting repository unchanged preserves existing compatible clients.

Compact referral bars sit above the catalog; their links, copy, and code are configured in `referrals.js`. The disclosure states that the owner may receive referral rewards.

The seasonal Christmas theme combines animated snow with a warm fireplace glow and cranberry/gold accents. Visitors can switch to the classic look with the header control. To retire the seasonal theme after the holidays, set `SEASONAL_THEME_ENABLED` to `false` in `theme.js`; the site then uses the classic appearance and hides the toggle. Snow is suppressed for users who request reduced motion.

## Local check

```sh
node --test tests/*.test.mjs
```

The GitHub Pages workflow runs the tests and deploys this static directory on pushes to `main`.
