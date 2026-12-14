export const SEASONAL_THEME_ENABLED = true;
export const THEME_OPTIONS = ["classic", "winter", "wrigleyville"];

export function defaultTheme(date = new Date(), enabled = SEASONAL_THEME_ENABLED) {
  const month = date.getMonth();
  const day = date.getDate();
  const holidaySeason = month === 11 || (month === 0 && day <= 7) || (month === 10 && day >= 20);
  return holidaySeason && enabled ? "winter" : "classic";
}

export function resolveTheme(preference, enabled = SEASONAL_THEME_ENABLED, date = new Date()) {
  if (preference === "wrigleyville") return "wrigleyville";
  if (preference === "classic") return "classic";
  if (preference === "winter") return enabled ? "winter" : "classic";
  return defaultTheme(date, enabled);
}
