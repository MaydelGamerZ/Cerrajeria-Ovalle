import {
  isDuplicateSubmissionError,
  reportSubmissionEvent,
} from "@/lib/submissionErrors";
import { describe, expect, it, vi } from "vitest";

describe("public submission error contracts", () => {
  it("recognizes database duplicate SQLSTATE", () => {
    expect(isDuplicateSubmissionError({ code: "23505" })).toBe(true);
    expect(isDuplicateSubmissionError({ code: "P0001" })).toBe(false);
  });

  it("emits structured actionable context without a vendor dependency", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    reportSubmissionEvent("timeout", {
      form: "review",
      reconciliation: "same-submission-id-retry",
    });
    expect(warn).toHaveBeenCalledWith("public_submission_event", {
      event: "timeout",
      form: "review",
      reconciliation: "same-submission-id-retry",
      error: undefined,
    });
    warn.mockRestore();
  });
});
