# Jmars Apps

Static landing page for published Jmars iOS and tvOS beta applications.

The page reads the existing public catalogs at runtime:

- iPhone and iPad: <https://jmargocubs.github.io/feather-apps/source.json>
- Apple TV: <https://jmargocubs.github.io/feather-apps/tvos-source.json>

It does not copy or publish feed files, app source, or IPA assets. Direct download links and catalog links are rendered from the live feed metadata. Release notes are fetched on demand from the GitHub Releases API based on each feed's current download URL. Keeping the source feed URLs and their hosting repository unchanged preserves existing compatible clients.

## Local check

```sh
node --test tests/*.test.mjs
```

The GitHub Pages workflow runs the tests and deploys this static directory on pushes to `main`.
