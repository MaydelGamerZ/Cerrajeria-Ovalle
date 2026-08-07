import { getReviewImageUrl, hasSupabaseEnv } from "@/lib/supabase/env";
import { validateQuote, validateReview } from "@/lib/validation";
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

  it("derives review images only from the configured Supabase storage path", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co/";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-key";
    expect(
      getReviewImageUrl("reviews/123e4567-e89b-12d3-a456-426614174000.jpg"),
    ).toBe(
      "https://project.supabase.co/storage/v1/object/public/review-images/reviews/123e4567-e89b-12d3-a456-426614174000.jpg",
    );
    expect(
      getReviewImageUrl("https://attacker.example/image.jpg"),
    ).toBeUndefined();
  });
});

describe("review validation", () => {
  it("preserves required-field behavior", () => {
    expect(validateReview({ name: "", rating: 0, comment: "" })).toEqual({
      name: "Ingresá tu nombre.",
      rating: "Elegí una calificación del 1 al 5.",
      comment: "Escribí un comentario.",
    });
  });

  it("rejects unsupported images", () => {
    expect(
      validateReview({
        name: "Ana",
        rating: 5,
        comment: "Excelente",
        image: { type: "application/pdf", size: 10 },
      }),
    ).toMatchObject({ image: "Elegí un archivo JPG, PNG, WebP o GIF válido." });
  });

  it.each([0, 6, 2.5, Number.NaN])("rejects rating %s", (rating) => {
    expect(
      validateReview({ name: "Ana", rating, comment: "Excelente" }),
    ).toMatchObject({ rating: "Elegí una calificación del 1 al 5." });
  });

  it("rejects a filled review honeypot", () => {
    expect(
      validateReview({
        name: "Ana",
        rating: 5,
        comment: "Excelente",
        website: "bot",
      }),
    ).toMatchObject({ form: "No se pudo enviar el formulario." });
  });
});
