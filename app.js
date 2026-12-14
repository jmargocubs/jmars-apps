import { IOS_SOURCE_URL, TVOS_SOURCE_URL, latestVersion, releaseLinks, splitCatalogs } from "./catalog.js";
import { resolveTheme, SEASONAL_THEME_ENABLED } from "./theme.js";
import { REFERRALS } from "./referrals.js";

const els = {
  grid: document.querySelector("#platform-panel"),
  status: document.querySelector("#catalog-status"),
  count: document.querySelector("#catalog-count"),
  iosCount: document.querySelector("#ios-count"),
  tvosCount: document.querySelector("#tvos-count"),
  sources: document.querySelector("#source-actions"),
  toast: document.querySelector("#toast"),
  tabs: [...document.querySelectorAll(".platform-tab")],
  themeToggle: document.querySelector("#theme-toggle"),
  themeColor: document.querySelector('meta[name="theme-color"]'),
  serviceGrid: document.querySelector("#service-grid"),
};

function applyTheme(preference) {
  const theme = resolveTheme(preference);
  document.documentElement.dataset.theme = theme;
  els.themeColor?.setAttribute("content", theme === "winter" ? "#101824" : "#f4f2ed");
  if (els.themeToggle) {
    els.themeToggle.hidden = !SEASONAL_THEME_ENABLED;
    els.themeToggle.setAttribute("aria-pressed", String(theme === "winter"));
    els.themeToggle.setAttribute("aria-label", theme === "winter" ? "Turn Christmas lights off" : "Turn Christmas lights on");
    els.themeToggle.querySelector("span").textContent = theme === "winter" ? "Winter lights on" : "Winter lights off";
  }
}

let savedTheme = null;
try { savedTheme = localStorage.getItem("jmars-theme"); } catch { /* storage is optional */ }
applyTheme(savedTheme);
els.themeToggle?.addEventListener("click", () => {
  const preference = document.documentElement.dataset.theme === "winter" ? "classic" : "winter";
  applyTheme(preference);
  try { localStorage.setItem("jmars-theme", preference); } catch { /* storage is optional */ }
});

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
  document.body.append(input);
  input.select();
  const copied = document.execCommand("copy");
  input.remove();
  return copied;
}

function copyButton(label, value, successMessage = "Source URL copied", failureMessage = "Select and copy the source URL below") {
  const button = node("button", "copy-source", label);
  button.type = "button";
  button.addEventListener("click", async () => toast(await copyText(value) ? successMessage : failureMessage));
  return button;
}

function renderSourceActions(platform) {
  const feed = platform === "ios" ? IOS_SOURCE_URL : TVOS_SOURCE_URL;
  const label = platform === "ios" ? "iOS source" : "Apple TV source";
  const actions = document.createDocumentFragment();
  actions.append(copyButton(`Copy ${label}`, feed));
  actions.append(anchor("Open feed ↗", feed, "source-link"));
  if (platform === "ios") {
    actions.append(anchor("Add to Feather ↗", `feather://source/${feed}`, "source-link primary", false));
  }
  els.sources.replaceChildren(actions);
}

function renderRecommendations() {
  const fragment = document.createDocumentFragment();
  for (const referral of REFERRALS) {
    const card = node("article", "service-card");
    card.append(node("p", "service-label", "Recommended service"));
    card.append(node("h3", "service-name", referral.name));
    card.append(node("p", "service-description", referral.description));
    if (referral.offer) card.append(node("p", "service-offer", referral.offer));
    const actions = node("div", "service-actions");
    const link = anchor(`${referral.action} ↗`, referral.href, "service-link");
    link.rel = "sponsored noopener noreferrer";
    actions.append(link);
    if (referral.code) {
      const code = node("span", "referral-code", `Code: ${referral.code}`);
      actions.append(code, copyButton("Copy code", referral.code, "Referral code copied", "Select and copy the code shown here"));
    }
    card.append(actions);
    fragment.append(card);
  }
  els.serviceGrid.replaceChildren(fragment);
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
  const iconUrl = safeHttps(app.iconURL);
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
  const titleGroup = node("div", "");
  titleGroup.append(node("h3", "app-name", app.name || app.bundleIdentifier));
  if (app.subtitle) titleGroup.append(node("p", "app-subtitle", app.subtitle));
  identity.append(titleGroup);
  top.append(identity, node("span", "platform-badge", platform === "ios" ? "iOS / iPadOS" : "tvOS"));
  card.append(top);

  const description = app.localizedDescription || app.subtitle || "Published beta build.";
  card.append(node("p", "app-description", description));

  const metadata = node("div", "release-meta");
  const versionText = [version?.version ? `v${version.version}` : null, version?.buildVersion ? `Build ${version.buildVersion}` : null].filter(Boolean).join(" · ");
  metadata.append(node("span", "", versionText || "Latest build"));
  if (version?.date) metadata.append(node("span", "", version.date));
  if (version?.minOSVersion) metadata.append(node("span", "", `${platform === "ios" ? "iOS" : "tvOS"} ${version.minOSVersion}+`));
  const size = formatSize(version?.size);
  if (size) metadata.append(node("span", "", size));
  card.append(metadata);

  const actions = node("div", "card-actions");
  const downloadUrl = safeHttps(version?.downloadURL);
  if (downloadUrl) actions.append(anchor(platform === "ios" ? "Download iPhone / iPad IPA ↓" : "Download Apple TV IPA ↓", downloadUrl, "download-link"));
  card.append(actions);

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
    card.append(notes);
  }

  if (Array.isArray(app.versions) && app.versions.length > 1) {
    const history = node("details", "history-details");
    history.append(node("summary", "", `Earlier builds (${app.versions.length - 1})`));
    renderHistory(history, app.versions);
    card.append(history);
  }
  return card;
}

function render(platform) {
  selectedPlatform = platform;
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
  els.count.textContent = `${cards.length} published ${platform === "ios" ? "iPhone / iPad" : "Apple TV"} apps`;
  els.status.textContent = "Live catalog data. Refresh the page to check for new releases.";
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
    els.status.dataset.kind = "error";
    els.status.textContent = "The live catalog could not be reached. Try again shortly, or open a source feed below.";
    els.count.textContent = "Catalog temporarily unavailable";
    els.grid.replaceChildren();
    renderSourceActions(selectedPlatform);
  }
}

els.tabs.forEach((tab) => tab.addEventListener("click", () => render(tab.dataset.platform)));
renderRecommendations();
loadCatalogs();
