# Jmars Apps

Static landing page for current Jmars iOS and tvOS beta applications.

The page reads the existing public catalogs at runtime and lists only the active Kyro X, InfraForge, Zepzi, and Sunny Meadow apps. Retired migration tools and experimental builds stay available in the original feeds but are not shown here.

- iPhone and iPad: <https://jmargocubs.github.io/feather-apps/source.json>
- Apple TV: <https://jmargocubs.github.io/feather-apps/tvos-source.json>

It does not copy or publish feed files, app source, or IPA assets. Direct download links and catalog links are rendered from the live feed metadata. Release notes are fetched on demand from the GitHub Releases API based on each feed's current download URL. Keeping the source feed URLs and their hosting repository unchanged preserves existing compatible clients.

Compact recommended-service cards sit below the app catalog; their links, copy, and code are configured in `referrals.js`. The disclosure states that the owner may receive referral rewards. Rakuten is described as cashback shopping without an unverified bonus claim.

The theme picker offers exactly Classic and Wrigleyville and persists the visitor's choice. During the holiday season (Nov 20–Jan 7), new visits default to Wrigleyville with restrained snow and warm icicle lights; otherwise Wrigleyville retains its Cubs identity without seasonal effects and new visits default to Classic. Wrigleyville uses original, generated ballpark wall photography inspired by the owner's reference, with visible brick, irregular ivy, green fencing and a yellow distance plaque; it also includes royal blue/red accents, a small 2016 World Series scoreboard tribute, and a waving Fly the W text flag. It does not use official logos or imply team affiliation. Previous saved Christmas-theme selections migrate to Wrigleyville. The Kyro X card uses the current black/red KX icon asset. Motion is reduced for visitors who request reduced motion.

## Local check

```sh
node --test tests/*.test.mjs
```

The GitHub Pages workflow runs the tests and deploys this static directory on pushes to `main`.
