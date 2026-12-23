import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  isSupportedLanguage,
} from "@/lib/i18n";

function pickLanguage(request: NextRequest) {
  // 1. Old-style links: /daily?lang=zh
  const fromQuery = request.nextUrl.searchParams.get("lang");
  if (isSupportedLanguage(fromQuery)) {
    return fromQuery;
  }

  // 2. The language the user chose last time.
  const fromCookie = request.cookies.get(LANGUAGE_COOKIE)?.value;
  if (isSupportedLanguage(fromCookie)) {
    return fromCookie;
  }

  // 3. The browser's preferred language.
  const accepted = request.headers.get("accept-language")?.toLowerCase() ?? "";
  if (accepted.startsWith("zh")) {
    return "zh";
  }

  return DEFAULT_LANGUAGE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const [, first] = pathname.split("/");

  if (isSupportedLanguage(first)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${pickLanguage(request)}${pathname === "/" ? "" : pathname}`;
  url.searchParams.delete("lang");
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals and static files (anything with a file extension).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
