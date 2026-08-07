import { RequestTimeoutError, withTimeout } from "@/lib/withTimeout";
import { describe, expect, it } from "vitest";

describe("withTimeout", () => {
  it("returns the promise value before the deadline", async () => {
    await expect(withTimeout(Promise.resolve("ok"), 50, "late")).resolves.toBe(
      "ok",
    );
  });

  it("rejects with a typed timeout error", async () => {
    await expect(
      withTimeout(new Promise(() => undefined), 5, "request timed out"),
    ).rejects.toMatchObject({
      name: RequestTimeoutError.name,
      message: "request timed out",
    });
  });

  it("aborts an abort-aware operation before reporting timeout", async () => {
    let aborted = false;
    await expect(
      withTimeout(
        (signal) =>
          new Promise((resolve) => {
            signal.addEventListener("abort", () => {
              aborted = true;
              resolve("aborted");
            });
          }),
        5,
        "request timed out",
      ),
    ).rejects.toBeInstanceOf(RequestTimeoutError);
    expect(aborted).toBe(true);
  });

  it("allows a non-abortable late completion to be reconciled by its caller", async () => {
    let completedLate = false;
    await expect(
      withTimeout(
        new Promise((resolve) =>
          setTimeout(() => {
            completedLate = true;
            resolve("late");
          }, 15),
        ),
        5,
        "request timed out",
      ),
    ).rejects.toBeInstanceOf(RequestTimeoutError);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(completedLate).toBe(true);
  });
});
