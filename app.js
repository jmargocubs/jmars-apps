import { IOS_SOURCE_URL, TVOS_SOURCE_URL, KYRO_X_CURRENT_ICON_URL, latestVersion, releaseLinks, splitCatalogs } from "./catalog.js?v=apps-direct-5";
import { isHolidaySeason, resolveTheme } from "./theme.js?v=apps-direct-8";
import { REFERRALS } from "./referrals.js?v=outfield-13";

const els = {
  grid: document.querySelector("#platform-panel"),
  status: document.querySelector("#catalog-status"),
  iosCount: document.querySelector("#ios-count"),
  tvosCount: document.querySelector("#tvos-count"),
  sources: document.querySelector("#source-actions"),
  toast: document.querySelector("#toast"),
  tabs: [...document.querySelectorAll(".platform-tab")],
  themePicker: document.querySelector("#theme-picker"),
  referralBars: document.querySelector("#referral-bars"),
};

function applyTheme(preference) {
  const theme = resolveTheme(preference);
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.holiday = String(theme === "wrigleyville" && isHolidaySeason());
  if (els.themePicker) els.themePicker.value = theme;
}

let savedTheme = null;
try { savedTheme = localStorage.getItem("jmars-theme"); } catch { /* storage is optional */ }
applyTheme(savedTheme);
if (savedTheme === "winter") {
  try { localStorage.setItem("jmars-theme", "wrigleyville"); } catch { /* storage is optional */ }
}
els.themePicker?.addEventListener("change", () => {
  const preference = els.themePicker.value;
  applyTheme(preference);
  try { localStorage.setItem("jmars-theme", preference); } catch { /* storage is optional */ }
});

const snow = document.querySelector(".snowfall");
for (let i = 0; i < 48; i++) {
  const flake = node("span");
  // Keep a few flakes in the visible ivy margins, outside the cards.
  if (i < 16) flake.style[i % 2 ? "left" : "right"] = "0.6%";
  else flake.style.left = ((i * 37) % 100) + "%";
  flake.style.fontSize = (12 + (i * 7) % 13) + "px";
  flake.style.animationDuration = (11 + i % 9) + "s";
  flake.style.animationDelay = -(i * 3.73) + "s";
  snow.append(flake);
}

const platformCatalogs = { ios: [], tvos: [] };
let selectedPlatform = "ios";
let toastTimer;

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function safeHttps(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function anchor(label, href, className, newTab = true) {
  const a = node("a", className, label);
  a.href = href;
  if (newTab) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 2100);
}

async function copyText(value) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch { /* use the selection fallback below */ }
  const input = node("textarea");
  input.value = value;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  (document.querySelector("dialog[open]") || document.body).append(input);
  input.select();
  try { return document.execCommand("copy"); }
  catch { return false; }
  finally { input.remove(); }
}

function copyButton(label, value, successMessage = "Source URL copied", failureMessage = "Select and copy the source URL below") {
  const button = node("button", "copy-source", label);
  button.type = "button";
  button.addEventListener("click", async () => toast(await copyText(value) ? successMessage : failureMessage));
  return button;
}

const nullsignHelp = document.querySelector("#nullsign-help");
const sourceURL = document.querySelector("#nullsign-url");
async function copyForNullSign() {
  const result = document.querySelector("#copy-result");
  result.textContent = "Copying source…";
  result.textContent = await copyText(sourceURL.textContent)
    ? "Source URL copied."
    : "Press and hold the URL below to copy it.";
}
const manualImport = node("button", "source-link", "Manual NullSign import");
manualImport.type = "button";
manualImport.setAttribute("aria-haspopup", "dialog");
manualImport.addEventListener("click", () => {
  nullsignHelp.showModal();
  copyForNullSign();
});
document.querySelector("#retry-copy").addEventListener("click", copyForNullSign);

function renderSourceActions(platform) {
  const feed = platform === "ios" ? IOS_SOURCE_URL : TVOS_SOURCE_URL;
  const label = platform === "ios" ? "iOS source" : "Apple TV source";
  const actions = document.createDocumentFragment();
  actions.append(copyButton(`Copy ${label}`, feed));
  actions.append(anchor("Open feed ↗", feed, "source-link"));
  const feather = document.querySelector("#feather");
  feather.hidden = platform !== "ios";
  feather.href = `feather://source/${feed}`;
  document.querySelector("#nullsign").href = `nullsign://source/${feed}`;
  actions.append(manualImport);
  sourceURL.textContent = feed;
  els.sources.replaceChildren(actions);
}

function renderReferralBars() {
  const fragment = document.createDocumentFragment();
  for (const referral of REFERRALS) {
    const bar = node("div", `referral-bar referral-${referral.id}`);
    const link = node("a", "referral-main");
    link.href = referral.href;
    link.target = "_blank";
    link.rel = "sponsored noopener noreferrer";
    link.append(node("strong", "referral-name", `${referral.name} ↗`));
    link.append(node("span", "referral-description", referral.description));
    bar.append(link);
    if (referral.code) {
      bar.append(copyButton("Copy code", referral.code, "Referral code copied", "Select and copy the code shown here"));
    }
    fragment.append(bar);
  }
  els.referralBars.replaceChildren(fragment);
}

function formatSize(size) {
  const bytes = Number(size);
  if (!Number.isFinite(bytes) || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function renderReleaseNotes(details, version) {
  const links = releaseLinks(version?.downloadURL);
  const body = node("div", "release-body", "Loading release notes…");
  details.append(body);
  if (!links) {
    body.textContent = "Release notes are unavailable for this asset.";
    return;
  }

  const cacheKey = `jmars-release:${links.repository}:${links.tag}`;
  let cached;
  try { cached = JSON.parse(localStorage.getItem(cacheKey) || "null"); } catch { cached = null; }
  const ttl = 12 * 60 * 60 * 1000;
  const useCached = cached && Date.now() - cached.fetchedAt < ttl;
  const content = (release) => {
    body.replaceChildren();
    body.append(node("p", "release-copy", release.body?.trim() || "No release notes were published with this build."));
    const url = safeHttps(release.html_url) || links.page;
    body.append(anchor("View release on GitHub ↗", url, "release-link"));
  };
  if (useCached) {
    content(cached);
    return;
  }

  fetch(links.api, { headers: { Accept: "application/vnd.github+json" } })
    .then((response) => {
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      return response.json();
    })
    .then((release) => {
      const safeRelease = { body: typeof release.body === "string" ? release.body : "", html_url: safeHttps(release.html_url) || links.page, fetchedAt: Date.now() };
      try { localStorage.setItem(cacheKey, JSON.stringify(safeRelease)); } catch { /* cache is optional */ }
      content(safeRelease);
    })
    .catch(() => {
      body.replaceChildren(node("p", "release-copy", "Release notes could not be loaded right now."));
      body.append(anchor("Open release notes on GitHub ↗", links.page, "release-link"));
    });
}

function renderHistory(details, versions) {
  const list = node("div", "older-list");
  for (const version of versions.slice(1)) {
    const row = node("div", "older-version");
    const build = [version.version ? `v${version.version}` : null, version.buildVersion ? `Build ${version.buildVersion}` : null, version.date].filter(Boolean).join(" · ");
    row.append(node("span", "", build || "Published build"));
    const links = node("span", "older-links");
    const download = safeHttps(version.downloadURL);
    if (download) links.append(anchor("IPA", download, "", true));
    const release = releaseLinks(version.downloadURL);
    if (release) links.append(anchor("Notes", release.page, "", true));
    row.append(links);
    list.append(row);
  }
  details.append(list);
}

function createCard(app, platform) {
  const version = latestVersion(app);
  const card = node("article", "app-card");
  const top = node("div", "app-card-top");
  const identity = node("div", "app-identity");
  const isCurrentKyroX = app.bundleIdentifier === "com.cubbiestream.kyro.rooms" || app.bundleIdentifier === "com.cubbiestream.kyro.tvos";
  const iconUrl = isCurrentKyroX ? KYRO_X_CURRENT_ICON_URL : safeHttps(app.iconURL);
  if (iconUrl) {
    const image = node("img", "app-icon");
    image.src = iconUrl;
    image.alt = "";
    image.loading = "lazy";
    image.addEventListener("error", () => image.replaceWith(node("span", "app-icon-fallback", (app.name || "J").trim().slice(0, 1))));
    identity.append(image);
  } else {
    identity.append(node("span", "app-icon-fallback", (app.name || "J").trim().slice(0, 1)));
  }
  const name = app.name || app.bundleIdentifier;
  const shortName = name.replace(/\s*[—–-]\s*Build\s+\d+$/i, "");
  identity.append(node("h2", "app-name", shortName));
  top.append(identity);
  card.append(top);
  const size = formatSize(version?.size);
  const build = version?.buildVersion ? "Build " + version.buildVersion : version?.version;
  card.append(node("p", "build-line", [build, size].filter(Boolean).join(" · ")));

  const info = node("dialog", "app-info");
  info.setAttribute("aria-label", name);
  const close = node("button", "copy-source", "Close");
  close.addEventListener("click", () => info.close());
  info.append(close, node("h2", "app-name", name));
  if (app.subtitle) info.append(node("p", "app-subtitle", app.subtitle));
  info.append(node("p", "app-description", app.localizedDescription || "Published beta build."));
  const metadata = node("div", "release-meta");
  const versionText = [version?.version ? `v${version.version}` : null, version?.buildVersion ? `Build ${version.buildVersion}` : null].filter(Boolean).join(" · ");
  metadata.append(node("span", "", versionText || "Latest build"));
  if (version?.date) metadata.append(node("span", "", version.date));
  if (version?.minOSVersion) metadata.append(node("span", "", `${platform === "ios" ? "iOS" : "tvOS"} ${version.minOSVersion}+`));
  if (size) metadata.append(node("span", "", size));
  info.append(metadata);

  const actions = node("div", "card-actions");
  const downloadUrl = safeHttps(version?.downloadURL);
  if (downloadUrl) {
    const download = anchor("Download IPA ↓", downloadUrl, "download-link");
    download.setAttribute("aria-label", "Download " + name + " IPA");
    actions.append(download);
  }
  const more = node("button", "more-info", "Details & notes");
  more.setAttribute("aria-label", shortName + " details and release notes");
  more.setAttribute("aria-haspopup", "dialog");
  more.addEventListener("click", () => info.showModal());
  card.append(actions, more, info);

  if (version) {
    const notes = node("details", "release-details");
    notes.append(node("summary", "", "Latest release notes"));
    let loaded = false;
    notes.addEventListener("toggle", () => {
      if (notes.open && !loaded) {
        loaded = true;
        renderReleaseNotes(notes, version);
      }
    });
    info.append(notes);
  }

  if (Array.isArray(app.versions) && app.versions.length > 1) {
    const history = node("details", "history-details");
    history.append(node("summary", "", `Earlier builds (${app.versions.length - 1})`));
    renderHistory(history, app.versions);
    info.append(history);
  }
  return card;
}

document.addEventListener("click", event => {
  if (!event.target.closest(".sources")) document.querySelector(".sources").open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") document.querySelector(".sources").open = false;
});

function render(platform) {
  selectedPlatform = platform;
  document.querySelector(".sources").open = false;
  const cards = platformCatalogs[platform] || [];
  els.tabs.forEach((tab) => {
    const active = tab.dataset.platform === platform;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  document.querySelector("#platform-panel").setAttribute("aria-labelledby", platform === "ios" ? "tab-ios" : "tab-tvos");
  renderSourceActions(platform);
  els.grid.replaceChildren();
  if (!cards.length) {
    els.grid.append(node("p", "empty-card", "No published builds are listed for this platform yet."));
  } else {
    for (const app of cards) els.grid.append(createCard(app, platform));
  }
  els.status.hidden = true;
  els.status.dataset.kind = "ok";
}

async function loadCatalogs() {
  try {
    const [iosResponse, tvosResponse] = await Promise.all([
      fetch(IOS_SOURCE_URL, { cache: "no-store" }),
      fetch(TVOS_SOURCE_URL, { cache: "no-store" }),
    ]);
    if (!iosResponse.ok || !tvosResponse.ok) throw new Error("Catalog request failed");
    const [iosCatalog, tvosCatalog] = await Promise.all([iosResponse.json(), tvosResponse.json()]);
    const catalogs = splitCatalogs(iosCatalog, tvosCatalog);
    platformCatalogs.ios = catalogs.ios;
    platformCatalogs.tvos = catalogs.tvos;
    els.iosCount.textContent = catalogs.ios.length;
    els.tvosCount.textContent = catalogs.tvos.length;
    render(selectedPlatform);
  } catch {
    els.status.hidden = false;
    els.status.dataset.kind = "error";
    els.status.textContent = "The live catalog could not be reached. Try again shortly, or use the Source menu.";
    els.grid.replaceChildren();
    renderSourceActions(selectedPlatform);
  }
}

els.tabs.forEach((tab) => tab.addEventListener("click", () => render(tab.dataset.platform)));
renderReferralBars();
renderSourceActions(selectedPlatform);
loadCatalogs();
