import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { getSupabaseEnv, hasSupabaseEnv } from "./lib/supabase/env";
import { withTimeout } from "./lib/withTimeout";

const AUTH_REQUEST_TIMEOUT = 5000;

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });
  const redirectToLogin = () => {
    const redirect = NextResponse.redirect(
      new URL("/?auth=required", request.url),
    );
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  };

  if (!hasSupabaseEnv()) return redirectToLogin();

  try {
    const { url, key } = getSupabaseEnv();
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    });

    const { data, error } = await withTimeout(
      supabase.auth.getUser(),
      AUTH_REQUEST_TIMEOUT,
      "Supabase auth check timed out.",
    );
    if (error || !data.user) return redirectToLogin();
  } catch {
    console.warn(
      "Supabase auth check failed; rejecting the protected request.",
    );
    return redirectToLogin();
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/dashboard/:path*"],
};
