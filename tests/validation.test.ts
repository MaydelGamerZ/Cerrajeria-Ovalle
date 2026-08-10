import { hasSupabaseEnv } from "@/lib/supabase/env";
import { validateQuote } from "@/lib/validation";
import { describe, expect, it } from "vitest";

describe("quote validation", () => {
  it("accepts a valid quote", () => {
    expect(
      validateQuote({
        name: "Ana",
        phone: "+56 9 1234 5678",
        service: "Cambio de cerradura",
      }),
    ).toEqual({});
  });

  it("rejects invalid phone and empty service", () => {
    expect(
      validateQuote({ name: "Ana", phone: "123", service: "" }),
    ).toMatchObject({
      phone: "Escribe un teléfono válido.",
      service: "Describe el servicio que necesitas.",
    });
  });

  it("rejects a filled honeypot", () => {
    expect(
      validateQuote({
        name: "Ana",
        phone: "12345678",
        service: "Cambio",
        website: "bot",
      }),
    ).toMatchObject({ form: "No se pudo enviar el formulario." });
  });
});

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
