import type { SupportedLanguage } from "@cometpisces/tarot-kit";

export const LANGUAGES = [
  "en",
  "zh",
] as const satisfies readonly SupportedLanguage[];

export const DEFAULT_LANGUAGE: SupportedLanguage = "en";

/** Cookie that remembers the user's language choice between visits. */
export const LANGUAGE_COOKIE = "arcana-nyx-lang";

/**
 * The URL segment stays "zh" to match the card data, but the content is
 * Traditional Chinese, so the document language is zh-Hant.
 */
export const HTML_LANG: Record<SupportedLanguage, string> = {
  en: "en",
  zh: "zh-Hant",
};

export function isSupportedLanguage(
  value: string | null | undefined,
): value is SupportedLanguage {
  return value === "en" || value === "zh";
}

/** Build an in-app href for a language, e.g. localizedHref("zh", "/daily") → "/zh/daily". */
export function localizedHref(language: SupportedLanguage, path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? `/${language}` : `/${language}${normalized}`;
}

/** Strip the language prefix: "/zh/daily" → "/daily", "/en" → "/". */
export function stripLanguagePrefix(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  if (!isSupportedLanguage(first)) {
    return pathname || "/";
  }
  return rest.length > 0 && rest.join("/") !== "" ? `/${rest.join("/")}` : "/";
}

export function rememberLanguage(language: SupportedLanguage): void {
  if (typeof document === "undefined") {
    return;
  }
  document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; max-age=31536000; samesite=lax`;
}
