import { getOpenStatus } from "@/lib/openStatus";
import { describe, expect, it } from "vitest";

// Mazatlán is UTC-7 all year.
const at = (iso: string) => new Date(`${iso}-07:00`);

describe("getOpenStatus", () => {
  it("is open on a weekday afternoon", () => {
    const status = getOpenStatus(at("2026-11-03T15:00:00"));
    expect(status.open).toBe(true);
    expect(status.message).toContain("7:00 p. m.");
  });

  it("is closed before opening and says when it opens today", () => {
    const status = getOpenStatus(at("2026-11-03T08:15:00"));
    expect(status.open).toBe(false);
    expect(status.message).toContain("abre hoy");
  });

  it("closes at 5 p. m. on Saturday", () => {
    expect(getOpenStatus(at("2026-11-07T16:59:00")).open).toBe(true);
    expect(getOpenStatus(at("2026-11-07T17:00:00")).open).toBe(false);
  });

  it("skips Sunday and points to Monday", () => {
    const status = getOpenStatus(at("2026-11-08T12:00:00"));
    expect(status.open).toBe(false);
    expect(status.message).toContain("mañana");
    const saturdayNight = getOpenStatus(at("2026-11-07T20:00:00"));
    expect(saturdayNight.message).toContain("el lunes");
  });
});
