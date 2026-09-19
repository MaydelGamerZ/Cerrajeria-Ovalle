import { hasSupabaseEnv } from "@/lib/supabase/env";
import { describe, expect, it } from "vitest";

describe("Supabase environment", () => {
  it("does not require Supabase variables for the public page", () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    process.env.NEXT_PUBLIC_SUPABASE_URL = "";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "";
    expect(hasSupabaseEnv()).toBe(false);

    if (url === undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = undefined;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = url;
    if (key === undefined)
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = undefined;
    else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = key;
  });
});
