export const SEASONAL_THEME_ENABLED = true;
export const THEME_OPTIONS = ["classic", "wrigleyville"];

export function isHolidaySeason(date = new Date(), enabled = SEASONAL_THEME_ENABLED) {
  const month = date.getMonth();
  const day = date.getDate();
  return enabled && (month === 11 || (month === 0 && day <= 7) || (month === 10 && day >= 20));
}

export function defaultTheme(date = new Date(), enabled = SEASONAL_THEME_ENABLED) {
  return isHolidaySeason(date, enabled) ? "wrigleyville" : "classic";
}

export function resolveTheme(preference, enabled = SEASONAL_THEME_ENABLED, date = new Date()) {
  if (preference === "wrigleyville") return "wrigleyville";
  if (preference === "classic") return "classic";
  // Migrate the previous standalone Christmas choice to the unified Wrigleyville theme.
  if (preference === "winter") return "wrigleyville";
  return defaultTheme(date, enabled);
}
