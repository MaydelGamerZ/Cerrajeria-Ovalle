import { SITE_URL, getSiteUrl } from "@/lib/constants";
import { config, middleware } from "@/middleware";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({ auth: { getUser } })),
}));

function protectedRequest() {
  return new NextRequest("https://example.com/admin/settings", {
    headers: { cookie: "sb-test-auth-token=token" },
  });
}

afterEach(() => {
  getUser.mockReset();
  vi.useRealTimers();
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-key";
});

describe("public configuration", () => {
  it("normalizes the configured canonical URL", () => {
    expect(SITE_URL).toMatch(/^https?:\/\/[^/]+$/);
    expect(getSiteUrl("https://cerrajeria-ovalle.online/path?preview=1")).toBe(
      "https://www.cerrajeria-ovalle.online",
    );
    expect(getSiteUrl("https://www.cerrajeria-ovalle.online/")).toBe(
      "https://www.cerrajeria-ovalle.online",
    );
    expect(getSiteUrl("https://example.com/")).toBe(
      "https://www.cerrajeria-ovalle.online",
    );
    expect(getSiteUrl("javascript:alert(1)")).toBe(
      "https://www.cerrajeria-ovalle.online",
    );
  });
});

describe("middleware scope", () => {
  it("does not run Supabase auth checks for public routes", () => {
    expect(config.matcher).toEqual([
      "/admin/:path*",
      "/account/:path*",
      "/dashboard/:path*",
    ]);
  });

  it("allows an authenticated protected request", async () => {
    getUser.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });
    const response = await middleware(protectedRequest());
    expect(response.status).toBe(200);
  });

  it("redirects an unauthenticated protected request", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    const response = await middleware(protectedRequest());
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://example.com/?auth=required",
    );
  });

  it("fails closed when the auth provider returns an error", async () => {
    getUser.mockResolvedValue({
      data: { user: null },
      error: new Error("down"),
    });
    const response = await middleware(protectedRequest());
    expect(response.status).toBe(307);
  });

  it("fails closed when the auth check times out", async () => {
    vi.useFakeTimers();
    getUser.mockReturnValue(new Promise(() => undefined));
    const responsePromise = middleware(protectedRequest());
    await vi.advanceTimersByTimeAsync(5000);
    expect((await responsePromise).status).toBe(307);
  });
});
