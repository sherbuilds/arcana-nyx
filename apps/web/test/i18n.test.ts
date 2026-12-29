import { describe, expect, it } from "vitest";
import {
  isSupportedLanguage,
  localizedHref,
  stripLanguagePrefix,
} from "@/lib/i18n";
import { getUiText } from "@/lib/glossary";
import { getOrientationTab } from "@/app/[lang]/daily/utils";

describe("language helpers", () => {
  it("recognises only en and zh", () => {
    expect(isSupportedLanguage("en")).toBe(true);
    expect(isSupportedLanguage("zh")).toBe(true);
    expect(isSupportedLanguage("fr")).toBe(false);
    expect(isSupportedLanguage(null)).toBe(false);
  });

  it("builds and strips language prefixes", () => {
    expect(localizedHref("zh")).toBe("/zh");
    expect(localizedHref("en", "/daily")).toBe("/en/daily");
    expect(localizedHref("en", "cards")).toBe("/en/cards");
    expect(stripLanguagePrefix("/zh/daily")).toBe("/daily");
    expect(stripLanguagePrefix("/en")).toBe("/");
    expect(stripLanguagePrefix("/en/")).toBe("/");
    expect(stripLanguagePrefix("/daily")).toBe("/daily");
  });

  it("maps orientations to dialog tabs", () => {
    expect(getOrientationTab("upright")).toBe(0);
    expect(getOrientationTab("reversed")).toBe(1);
  });
});

// Turn the dictionary into plain data: call text functions with sample values.
function flatten(value: unknown, path = ""): Record<string, string> {
  if (typeof value === "string") {
    return { [path]: value };
  }
  if (typeof value === "function") {
    return { [path]: String(value(3, 7)) };
  }
  if (Array.isArray(value) || (value && typeof value === "object")) {
    return Object.entries(value).reduce(
      (all, [key, child]) => ({ ...all, ...flatten(child, `${path}.${key}`) }),
      {},
    );
  }
  return {};
}

describe("UI dictionary", () => {
  const en = flatten(getUiText("en"));
  const zh = flatten(getUiText("zh"));

  it("has the same entries in both languages", () => {
    expect(Object.keys(zh).sort()).toEqual(Object.keys(en).sort());
  });

  it("has no empty strings", () => {
    for (const [key, value] of Object.entries({ ...en, ...zh })) {
      expect(value.trim(), key).not.toBe("");
    }
  });

  it("uses Traditional Chinese, like the card data", () => {
    // Common Simplified-only characters that have different Traditional forms.
    const simplifiedOnly =
      /[们这个说时会对过还发现关来与为国实学点应动体义欢爱际处问题长门开观变听书灵权宝剑币圣轻进张库选择启历详键词载]/;
    for (const [key, value] of Object.entries(zh)) {
      expect(value, key).not.toMatch(simplifiedOnly);
    }
  });
});

describe("Library card order", () => {
  it("follows the filter chip order in both languages", async () => {
    const { CARD_GROUP_ORDER } = await import("@/lib/glossary");
    for (const lang of ["en", "zh"] as const) {
      const chips = Object.keys(getUiText(lang).cards.filters).filter(
        (key) => key !== "all",
      );
      expect(chips).toEqual([...CARD_GROUP_ORDER]);
    }
  });
});
