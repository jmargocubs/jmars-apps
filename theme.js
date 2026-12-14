export const SEASONAL_THEME_ENABLED = true;

export function resolveTheme(preference, enabled = SEASONAL_THEME_ENABLED) {
  if (!enabled || preference === "classic") return "classic";
  return "winter";
}
