import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migration = (name: string) =>
  readFileSync(`supabase/migrations/${name}`, "utf8");

describe("public submission migration assumptions", () => {
  it("preserves and converts legacy image URLs before the final path-only check", () => {
    const hardening = migration(
      "20260805200000_harden_public_submission_policies.sql",
    );
    const paths = migration("20260805230000_idempotent_review_paths.sql");
    expect(hardening).not.toContain("add constraint reviews_image_url_check");
    expect(paths).toContain("add column if not exists image_url_legacy");
    expect(paths).toContain("image_url_legacy = image_url");
    expect(paths).toContain(".supabase\\.co");
    expect(paths).toContain("image_path = substring");
    expect(paths.indexOf("image_url_legacy = image_url")).toBeLessThan(
      paths.indexOf("set image_url = null"),
    );
    expect(paths.indexOf("image_path = substring")).toBeLessThan(
      paths.indexOf("set image_url = null"),
    );
    expect(paths.indexOf("set image_url = null")).toBeLessThan(
      paths.indexOf("add constraint reviews_image_url_check"),
    );
  });

  it("uses duplicate SQLSTATE and non-failing validation rollout constraints", () => {
    expect(
      migration("20260805220000_public_submission_abuse_guards.sql"),
    ).toContain("errcode = '23505'");
    expect(migration("20260805230000_idempotent_review_paths.sql")).toContain(
      ") not valid;",
    );
  });
});
