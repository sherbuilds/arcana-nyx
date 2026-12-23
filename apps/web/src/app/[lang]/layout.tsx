import type { Metadata } from "next";
import { notFound } from "next/navigation";
import * as React from "react";
import { AppNavbar } from "../AppNavbar";
import { BottomNav } from "../BottomNav";
import { Providers } from "../providers";
import { getUiText } from "@/lib/glossary";
import { HTML_LANG, LANGUAGES, isSupportedLanguage } from "@/lib/i18n";
import { fontVariables } from "@/theme/fonts";
import "../../theme/fonts.css";

// Only /en and /zh exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isSupportedLanguage(lang)) {
    return {};
  }
  const text = getUiText(lang);
  return {
    title: text.common.appName,
    description: text.common.tagline,
    alternates: { languages: { en: "/en", "zh-Hant": "/zh" } },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  return (
    <html lang={HTML_LANG[lang]} className={fontVariables}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          background: "#090B14",
        }}
      >
        <Providers>
          <div
            style={{
              width: "100%",
              maxWidth: 430,
              minHeight: "100vh",
              background: "transparent",
              boxShadow: "0 8px 24px rgba(0,0,0,0.28)",
            }}
          >
            <AppNavbar language={lang} />
            <main style={{ paddingBottom: 88 }}>{children}</main>
            <BottomNav language={lang} />
          </div>
        </Providers>
      </body>
    </html>
  );
}
