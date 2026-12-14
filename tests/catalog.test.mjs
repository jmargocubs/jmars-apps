import test from "node:test";
import assert from "node:assert/strict";
import { latestVersion, releaseLinks, splitCatalogs, IOS_SOURCE_URL, TVOS_SOURCE_URL } from "../catalog.js";
import { resolveTheme, SEASONAL_THEME_ENABLED } from "../theme.js";

test("platform catalogs keep Apple TV apps out of the iOS listing", () => {
  const result = splitCatalogs(
    { apps: [{ bundleIdentifier: "ios.one" }, { bundleIdentifier: "tv.one" }, { bundleIdentifier: "ios.two" }] },
    { apps: [{ bundleIdentifier: "tv.one" }] },
  );
  assert.deepEqual(result.ios.map((app) => app.bundleIdentifier), ["ios.one", "ios.two"]);
  assert.deepEqual(result.tvos.map((app) => app.bundleIdentifier), ["tv.one"]);
});

test("catalogs stay pointed to the original compatible feed endpoints", () => {
  assert.equal(IOS_SOURCE_URL, "https://jmargocubs.github.io/feather-apps/source.json");
  assert.equal(TVOS_SOURCE_URL, "https://jmargocubs.github.io/feather-apps/tvos-source.json");
});

test("latest version uses the catalog's current head build", () => {
  assert.deepEqual(latestVersion({ versions: [{ buildVersion: "36" }, { buildVersion: "35" }] }), { buildVersion: "36" });
  assert.equal(latestVersion({ versions: [] }), null);
});

test("release links are derived from the original IPA URL", () => {
  assert.deepEqual(releaseLinks("https://github.com/jmargocubs/Kyro/releases/download/kyro-v1.2-build3/app.ipa"), {
    api: "https://api.github.com/repos/jmargocubs/Kyro/releases/tags/kyro-v1.2-build3",
    page: "https://github.com/jmargocubs/Kyro/releases/tag/kyro-v1.2-build3",
    tag: "kyro-v1.2-build3",
    repository: "jmargocubs/Kyro",
  });
  assert.equal(releaseLinks("https://example.com/app.ipa"), null);
});

test("seasonal theme can be disabled centrally and classic mode remains selectable", () => {
  assert.equal(SEASONAL_THEME_ENABLED, true);
  assert.equal(resolveTheme(null), "winter");
  assert.equal(resolveTheme("classic"), "classic");
  assert.equal(resolveTheme(null, false), "classic");
});
