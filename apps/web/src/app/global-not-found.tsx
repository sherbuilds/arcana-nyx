import type { Metadata } from "next";
import { getUiText } from "@/lib/glossary";
import { LANGUAGES, localizedHref } from "@/lib/i18n";
import { fontVariables } from "@/theme/fonts";
import "../theme/fonts.css";

export const metadata: Metadata = {
  title: "404 - Arcana Nyx",
  robots: { index: false },
};

// Rendered for any URL that matches no route. It has no access to the
// current language, so it shows both.
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#090B14",
          color: "#F5F1FF",
          fontFamily: "var(--font-body)",
        }}
      >
        <main style={{ maxWidth: 360, padding: 24, textAlign: "center" }}>
          {LANGUAGES.map((language) => {
            const text = getUiText(language).notFound;
            return (
              <section
                key={language}
                lang={language === "zh" ? "zh-Hant" : "en"}
                style={{ marginBottom: 32 }}
              >
                <h1
                  style={{
                    fontFamily:
                      language === "zh"
                        ? "var(--font-chinese-display)"
                        : "var(--font-display)",
                    margin: "0 0 8px",
                  }}
                >
                  {text.title}
                </h1>
                <p style={{ color: "#B8B4C8", margin: "0 0 16px" }}>
                  {text.body}
                </p>
                <a
                  href={localizedHref(language)}
                  style={{ color: "#A99DFF", fontWeight: 700 }}
                >
                  {text.backHome}
                </a>
              </section>
            );
          })}
        </main>
      </body>
    </html>
  );
}
