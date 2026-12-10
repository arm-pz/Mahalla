import { describe, expect, it } from "vitest";
import {
  calculateCommitmentTotal,
  calculateFitrTotal,
  classifyJanazahWindow,
  computeQuorumProgress,
  computeSlotRemaining,
  deriveCarePlanStatus,
  deriveJanazahStatus,
} from "./rules";

describe("deriveCarePlanStatus", () => {
  it("throws when the goal is zero or negative", () => {
    expect(() => deriveCarePlanStatus(100, 0)).toThrow();
    expect(() => deriveCarePlanStatus(100, -5)).toThrow();
  });
  it("is open with nothing committed", () => {
    expect(deriveCarePlanStatus(0, 7000)).toBe("open");
  });
  it("is partially covered below the goal", () => {
    expect(deriveCarePlanStatus(100, 7000)).toBe("partially_covered");
    expect(deriveCarePlanStatus(6999, 7000)).toBe("partially_covered");
  });
  it("is fully covered at or above the goal", () => {
    expect(deriveCarePlanStatus(7000, 7000)).toBe("fully_covered");
    expect(deriveCarePlanStatus(9000, 7000)).toBe("fully_covered");
  });
});

describe("computeSlotRemaining", () => {
  it("subtracts claimed from total", () => {
    expect(computeSlotRemaining(12, 5)).toBe(7);
    expect(computeSlotRemaining(12, 12)).toBe(0);
  });
  it("never goes negative", () => {
    expect(computeSlotRemaining(12, 15)).toBe(0);
  });
});

describe("calculateCommitmentTotal", () => {
  it("multiplies unit, slots and months for monthly cadence", () => {
    expect(calculateCommitmentTotal(500, 1, 6, "monthly")).toEqual({
      perPeriodInr: 500,
      totalInr: 3000,
    });
    expect(calculateCommitmentTotal(1000, 2, 12, "monthly")).toEqual({
      perPeriodInr: 2000,
      totalInr: 24000,
    });
  });
  it("clamps months to 1..12 and floors fractions", () => {
    expect(calculateCommitmentTotal(100, 1, 0, "monthly").totalInr).toBe(100);
    expect(calculateCommitmentTotal(100, 1, 40, "monthly").totalInr).toBe(1200);
    expect(calculateCommitmentTotal(100, 1, 3.9, "monthly").totalInr).toBe(300);
  });
  it("ignores months for one-time cadence", () => {
    expect(calculateCommitmentTotal(1500, 1, 12, "one_time")).toEqual({
      perPeriodInr: 1500,
      totalInr: 1500,
    });
  });
});

describe("calculateFitrTotal", () => {
  it("multiplies family size by the staple rate", () => {
    expect(calculateFitrTotal(5, 120)).toBe(600);
    expect(calculateFitrTotal(4, 90)).toBe(360);
  });
  it("clamps family size to 1..20 and floors", () => {
    expect(calculateFitrTotal(0, 120)).toBe(120);
    expect(calculateFitrTotal(-3, 120)).toBe(120);
    expect(calculateFitrTotal(25, 120)).toBe(2400);
    expect(calculateFitrTotal(4.8, 120)).toBe(480);
  });
  it("uses a minimum rate of 1 and floors the rate", () => {
    expect(calculateFitrTotal(2, 0)).toBe(2);
    expect(calculateFitrTotal(2, 99.9)).toBe(198);
  });
});

describe("deriveJanazahStatus", () => {
  it("is reported with 0 or 1 confirmations", () => {
    expect(deriveJanazahStatus(0)).toEqual({
      status: "reported",
      confirmationsCount: 0,
    });
    expect(deriveJanazahStatus(1)).toEqual({
      status: "reported",
      confirmationsCount: 1,
    });
  });
  it("is confirmed from 2 confirmations", () => {
    expect(deriveJanazahStatus(2)).toEqual({
      status: "confirmed",
      confirmationsCount: 2,
    });
    expect(deriveJanazahStatus(7).status).toBe("confirmed");
  });
  it("is mosque_verified whenever a verifier label exists, never downgraded", () => {
    expect(deriveJanazahStatus(0, "Ukkadam Zone Rep")).toEqual({
      status: "mosque_verified",
      verifiedByLabel: "Ukkadam Zone Rep",
    });
    expect(deriveJanazahStatus(5, "Ukkadam Zone Rep").status).toBe(
      "mosque_verified",
    );
  });
  it("ignores an empty verifier label", () => {
    expect(deriveJanazahStatus(1, "  ").status).toBe("reported");
    expect(deriveJanazahStatus(1, null).status).toBe("reported");
  });
});

describe("computeQuorumProgress", () => {
  it("works toward 40 first", () => {
    const p = computeQuorumProgress(10);
    expect(p.target).toBe(40);
    expect(p.ratio).toBe(0.25);
    expect(p.remaining).toBe(30);
    expect(p.reached40).toBe(false);
    expect(p.reached100).toBe(false);
  });
  it("switches to 100 once 40 is reached", () => {
    const p = computeQuorumProgress(40);
    expect(p.target).toBe(100);
    expect(p.ratio).toBe(0.4);
    expect(p.remaining).toBe(60);
    expect(p.reached40).toBe(true);
  });
  it("caps the ratio at 1 beyond 100", () => {
    const p = computeQuorumProgress(140);
    expect(p.ratio).toBe(1);
    expect(p.remaining).toBe(0);
    expect(p.reached100).toBe(true);
  });
  it("treats negative counts as zero", () => {
    expect(computeQuorumProgress(-4).attendingCount).toBe(0);
  });
});

describe("classifyJanazahWindow", () => {
  const now = "2026-12-12T12:00:00.000Z";
  const at = (minutesFromNow: number) =>
    new Date(Date.parse(now) + minutesFromNow * 60000).toISOString();

  it("is active for upcoming prayers and up to 2 hours after", () => {
    expect(classifyJanazahWindow(at(90), now, false)).toBe("active");
    expect(classifyJanazahWindow(at(0), now, false)).toBe("active");
    expect(classifyJanazahWindow(at(-120), now, false)).toBe("active");
  });
  it("is past_24h between 2 hours and 26 hours after", () => {
    expect(classifyJanazahWindow(at(-121), now, false)).toBe("past_24h");
    expect(classifyJanazahWindow(at(-1560), now, false)).toBe("past_24h");
  });
  it("is archived after 26 hours", () => {
    expect(classifyJanazahWindow(at(-1561), now, false)).toBe("archived");
  });
  it("keeps demo-pinned notices active forever", () => {
    expect(classifyJanazahWindow(at(-100000), now, true)).toBe("active");
  });
  it("throws on an invalid timestamp", () => {
    expect(() => classifyJanazahWindow("nope", now, false)).toThrow();
  });
});
