export const IOS_SOURCE_URL = "https://jmargocubs.github.io/feather-apps/source.json";
export const TVOS_SOURCE_URL = "https://jmargocubs.github.io/feather-apps/tvos-source.json";
export const KYRO_X_CURRENT_ICON_URL = "assets/kyro-x-current.png?v=red-kx";

// Keep the public page focused on the apps currently in active development.
// Experimental builds, migration utilities, and retired products remain in
// their original feeds for existing users but are intentionally not listed here.
export const CURRENT_IOS_APP_IDS = new Set([
  "com.cubbiestream.kyro.rooms",
  "app.flippy.reader", // Zepzi
  "com.sunnymeadow.app.beta",
  "app.infraforge",
]);
export const CURRENT_TVOS_APP_IDS = new Set([
  "com.cubbiestream.kyro.tvos",
]);

export function splitCatalogs(iosCatalog, tvosCatalog) {
  const tvosApps = Array.isArray(tvosCatalog?.apps) ? tvosCatalog.apps : [];
  const tvosIdentifiers = new Set(tvosApps.map((app) => app.bundleIdentifier).filter(Boolean));
  const allIosApps = Array.isArray(iosCatalog?.apps) ? iosCatalog.apps : [];
  return {
    ios: allIosApps.filter((app) => app?.bundleIdentifier && CURRENT_IOS_APP_IDS.has(app.bundleIdentifier) && !tvosIdentifiers.has(app.bundleIdentifier)),
    tvos: tvosApps.filter((app) => app?.bundleIdentifier && CURRENT_TVOS_APP_IDS.has(app.bundleIdentifier)),
  };
}

export function latestVersion(app) {
  return Array.isArray(app?.versions) && app.versions.length ? app.versions[0] : null;
}

export function releaseLinks(downloadURL) {
  try {
    const url = new URL(downloadURL);
    if (url.protocol !== "https:" || url.hostname !== "github.com") return null;
    const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    if (parts.length !== 6 || parts[2] !== "releases" || parts[3] !== "download") return null;
    const owner = parts[0];
    const repository = parts[1];
    const tag = parts[4];
    if (!owner || !repository || !tag) return null;
    const api = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/releases/tags/${encodeURIComponent(tag)}`;
    const page = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/releases/tag/${encodeURIComponent(tag)}`;
    return { api, page, tag, repository: `${owner}/${repository}` };
  } catch {
    return null;
  }
}
