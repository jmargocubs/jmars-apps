# Jmars Apps

Static landing page for current Jmars iOS and tvOS beta applications.

The page reads the existing public catalogs at runtime and lists only the active Kyro X, InfraForge, Zepzi, and Sunny Meadow apps. Retired migration tools and experimental builds stay available in the original feeds but are not shown here.

- iPhone and iPad: <https://jmargocubs.github.io/feather-apps/source.json>
- Apple TV: <https://jmargocubs.github.io/feather-apps/tvos-source.json>

It does not copy or publish feed files, app source, or IPA assets. Direct download links and catalog links are rendered from the live feed metadata. Release notes are fetched on demand from the GitHub Releases API based on each feed's current download URL. Keeping the source feed URLs and their hosting repository unchanged preserves existing compatible clients.

Compact referral bars sit above the catalog; their links, copy, and code are configured in `referrals.js`. The disclosure states that the owner may receive referral rewards. Rakuten's bonus copy includes the current offer window and qualifying-spend terms.

The theme picker offers exactly Classic and Wrigleyville and persists the visitor's choice. During the holiday season (Nov 20–Jan 7), new visits default to Wrigleyville with festive snow, frosted ivy, and a restrained icicle-light strand around the full perimeter; otherwise Wrigleyville retains its Cubs identity without seasonal decorations and new visits default to Classic. Wrigleyville adds original ivy vines and a brick-wall texture behind the app catalog, a bold 2016 World Series scoreboard tribute, royal blue/red accents, and a waving Fly the W text flag. It does not use official logos or imply team affiliation. Previous saved Christmas-theme selections migrate to Wrigleyville. The Kyro X card uses the current black/red KX icon asset. Motion is reduced for visitors who request reduced motion.

## Local check

```sh
node --test tests/*.test.mjs
```

The GitHub Pages workflow runs the tests and deploys this static directory on pushes to `main`.
