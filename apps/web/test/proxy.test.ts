import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

function request(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(new URL(path, "https://arcana.test"), { headers });
}

function redirectTarget(response: Response) {
  const location = response.headers.get("location");
  return location
    ? new URL(location).pathname + new URL(location).search
    : null;
}

describe("proxy", () => {
  it("lets language-prefixed paths through", () => {
    expect(redirectTarget(proxy(request("/zh/daily")))).toBeNull();
    expect(redirectTarget(proxy(request("/en")))).toBeNull();
  });

  it("redirects to English by default", () => {
    expect(redirectTarget(proxy(request("/")))).toBe("/en");
    expect(redirectTarget(proxy(request("/cards")))).toBe("/en/cards");
  });

  it("maps old ?lang= links and drops the parameter", () => {
    expect(redirectTarget(proxy(request("/daily?lang=zh")))).toBe("/zh/daily");
  });

  it("prefers the saved language cookie over the browser language", () => {
    const response = proxy(
      request("/", {
        cookie: "arcana-nyx-lang=en",
        "accept-language": "zh-TW,zh;q=0.9",
      }),
    );
    expect(redirectTarget(response)).toBe("/en");
  });

  it("falls back to the browser language", () => {
    const response = proxy(
      request("/daily", { "accept-language": "zh-TW,zh;q=0.9" }),
    );
    expect(redirectTarget(response)).toBe("/zh/daily");
  });
});
