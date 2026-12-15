import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { latestVersion, releaseLinks, splitCatalogs, IOS_SOURCE_URL, TVOS_SOURCE_URL, KYRO_X_CURRENT_ICON_URL } from "../catalog.js";
import { defaultTheme, isHolidaySeason, resolveTheme, SEASONAL_THEME_ENABLED, THEME_OPTIONS } from "../theme.js";
import { REFERRALS } from "../referrals.js";

test("the outfield covers the viewport without painting solid browser bars", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(html, /name="viewport"[^>]*viewport-fit=cover/);
  assert.doesNotMatch(html, /name="theme-color"/);
  assert.match(css, /html\[data-theme="wrigleyville"\]\s*\{[^}]*background: url\("assets\/outfield-brick\.webp"\) repeat/);
  assert.doesNotMatch(css, /body::before|background-attachment:\s*fixed/);
  assert.match(css, /\.snowfall\s*\{[^}]*position: absolute;[^}]*container-type: size/);
  assert.match(css, /100cqh \+ 60px/);
  for (const edge of ["top", "bottom", "left", "right"]) assert.ok(css.includes("env(safe-area-inset-" + edge));
});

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

test("the outfield has separate masonry and ivy layers and a centered distance marker", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(html, /aria-label="400 feet"/);
  assert.doesNotMatch(html + css, /icicle|wrigley-tribute|WORLD SERIES|wrigley-ballpark-texture/);
  for (const asset of ["outfield-brick.webp", "boston-ivy.webp"]) {
    assert.ok(css.includes(asset));
    const file = await readFile(new URL("../assets/" + asset, import.meta.url));
    assert.equal(file.toString("ascii", 8, 12), "WEBP");
  }
});

test("legacy Christmas preference migrates to persistent Wrigleyville", () => {
  assert.equal(resolveTheme("winter", true, new Date(2026, 11, 14)), "wrigleyville");
});

test("referral cards remain below the app catalog and use verified, careful copy", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.indexOf('id="platform-panel"') < html.indexOf('class="referral-strip"'));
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
  assert.ok(rakuten.description.includes("$50 bonus"));
  assert.match(rakuten.description, /qualifying purchases within 90 days/);
});
