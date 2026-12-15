import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { latestVersion, releaseLinks, splitCatalogs, IOS_SOURCE_URL, TVOS_SOURCE_URL, KYRO_X_CURRENT_ICON_URL } from "../catalog.js";
import { defaultTheme, isHolidaySeason, resolveTheme, SEASONAL_THEME_ENABLED, THEME_OPTIONS } from "../theme.js";
import { REFERRALS } from "../referrals.js";

test("catalog only shows current active iOS and tvOS apps", () => {
  const result = splitCatalogs(
    { apps: [
      { bundleIdentifier: "com.cubbiestream.kyro.rooms" },
      { bundleIdentifier: "com.cubbiestream.kyro" },
      { bundleIdentifier: "com.cubbiestream.kyro.tvos" },
      { bundleIdentifier: "app.flippy.reader" },
      { bundleIdentifier: "com.sunnymeadow.app.beta" },
      { bundleIdentifier: "com.cubbiestream.kyro.labs" },
      { bundleIdentifier: "app.infraforge" },
    ] },
    { apps: [
      { bundleIdentifier: "com.cubbiestream.kyro.tvos" },
      { bundleIdentifier: "com.cubbiestream.kyro.tvos.rooms" },
      { bundleIdentifier: "com.cubbiestream.kyro.tvos.marquee" },
    ] },
  );
  assert.deepEqual(result.ios.map((app) => app.bundleIdentifier), [
    "com.cubbiestream.kyro.rooms",
    "app.flippy.reader",
    "com.sunnymeadow.app.beta",
    "app.infraforge",
  ]);
  assert.deepEqual(result.tvos.map((app) => app.bundleIdentifier), ["com.cubbiestream.kyro.tvos"]);
});

test("catalogs stay pointed to the original compatible feed endpoints", () => {
  assert.equal(IOS_SOURCE_URL, "https://jmargocubs.github.io/feather-apps/source.json");
  assert.equal(TVOS_SOURCE_URL, "https://jmargocubs.github.io/feather-apps/tvos-source.json");
  assert.equal(KYRO_X_CURRENT_ICON_URL, "assets/kyro-x-current.png?v=red-kx");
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

test("exactly two themes are selectable and Wrigleyville carries the holiday default", () => {
  assert.equal(SEASONAL_THEME_ENABLED, true);
  assert.deepEqual(THEME_OPTIONS, ["classic", "wrigleyville"]);
  assert.equal(isHolidaySeason(new Date(2026, 10, 20)), true);
  assert.equal(isHolidaySeason(new Date(2027, 0, 8)), false);
  assert.equal(isHolidaySeason(new Date(2026, 11, 14), false), false);
  assert.equal(defaultTheme(new Date(2026, 11, 14)), "wrigleyville");
  assert.equal(defaultTheme(new Date(2027, 0, 7)), "wrigleyville");
  assert.equal(defaultTheme(new Date(2026, 10, 19)), "classic");
  assert.equal(defaultTheme(new Date(2026, 5, 14)), "classic");
  assert.equal(resolveTheme(null, true, new Date(2026, 11, 14)), "wrigleyville");
  assert.equal(resolveTheme("classic"), "classic");
  assert.equal(resolveTheme("winter", false), "wrigleyville");
  assert.equal(resolveTheme(null, false, new Date(2026, 11, 14)), "classic");
  assert.equal(resolveTheme("wrigleyville"), "wrigleyville");
});

test("theme picker exposes only Classic and Wrigleyville", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const options = [...html.matchAll(/<option value="([^"]+)"/g)].map(([, value]) => value);
  assert.deepEqual(options, THEME_OPTIONS);
  assert.doesNotMatch(html, />Christmas</);
});

test("Wrigleyville uses original brick, ivy, and full-perimeter seasonal lights", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(html, /class="icicle-edge top"/);
  assert.match(html, /class="icicle-edge bottom"/);
  assert.match(html, /class="icicle-edge left"/);
  assert.match(html, /class="icicle-edge right"/);
  assert.match(css, /assets\/wrigley-icicle\.svg/);
  assert.match(css, /assets\/wrigley-ivy-horizontal\.svg/);
  assert.match(css, /assets\/wrigley-ivy-vertical\.svg/);
  assert.match(css, /assets\/wrigley-brick\.svg/);
  assert.match(css, /data-holiday="true"[^\n]+\.icicle-frame \{ display: block/);
  for (const asset of ["wrigley-icicle.svg", "wrigley-ivy-horizontal.svg", "wrigley-ivy-vertical.svg", "wrigley-brick.svg"]) {
    const svg = await readFile(new URL(`../assets/${asset}`, import.meta.url), "utf8");
    assert.match(svg, /<svg\b/);
  }
});

test("legacy Christmas preference migrates to persistent Wrigleyville", () => {
  assert.equal(resolveTheme("winter", true, new Date(2026, 11, 14)), "wrigleyville");
});

test("compact referral bars keep owner-approved links and disclosure copy", () => {
  assert.deepEqual(REFERRALS.map(({ id, href }) => [id, href]), [
    ["rakuten", "https://www.rakuten.com/r/DAVIDB9459?eeid=44971"],
    ["muse", "https://muse.ai/join"],
  ]);
  const muse = REFERRALS.find((item) => item.id === "muse");
  assert.equal(muse.code, "WNY767");
  assert.match(muse.description, /within 48 hours/);
  assert.match(muse.description, /1 billion Muse tokens each/);
  assert.match(muse.description, /offer terms apply/);
  const rakuten = REFERRALS.find((item) => item.id === "rakuten");
  assert.match(rakuten.description, /Spend \$50 in qualifying purchases within 90 days/);
  assert.match(rakuten.description, /\$50 bonus, plus cashback/);
  assert.match(rakuten.description, /Dec 31, 2026/);
});
