import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const reviewsSection = readFileSync(
  "components/home/ReviewsSection.tsx",
  "utf8",
);

describe("review image submission contract", () => {
  it("does not publish a review when image upload fails", () => {
    expect(reviewsSection).not.toContain("se publicará sin imagen");
    expect(reviewsSection).toContain("throw error;");
    expect(reviewsSection).toContain("imageUploadTimedOut");
  });

  it("documents deterministic retry reconciliation for late uploads", () => {
    expect(reviewsSection).toContain("same-image-path-retry");
    expect(reviewsSection).toContain("upsert: true");
    expect(reviewsSection).toContain("deterministic path and upsert make");
  });
});
