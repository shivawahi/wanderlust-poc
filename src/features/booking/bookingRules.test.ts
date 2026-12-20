import { describe, expect, it } from "vitest";
import { packages } from "../../data/packages";
import {
  bookingReference,
  canTransition,
  earliestDepartureDate,
  estimateTotalUsd,
  GROUP_MESSAGE,
  validateBooking,
} from "./bookingRules";

const TODAY = "2026-06-01";
const valid = {
  packageId: packages[0].id,
  travellerName: "Ada Lovelace",
  travellers: 2,
  departureDate: "2026-06-15",
};

describe("validateBooking", () => {
  it("accepts a valid booking (departure exactly 14 days out)", () => {
    expect(validateBooking(valid, TODAY)).toEqual({});
  });

  it("B1: rejects an unknown package", () => {
    expect(validateBooking({ ...valid, packageId: "nope" }, TODAY).packageId).toBeDefined();
  });

  it("B2: rejects empty, 1-char and 81-char names; trims whitespace", () => {
    expect(validateBooking({ ...valid, travellerName: "   " }, TODAY).travellerName).toBeDefined();
    expect(validateBooking({ ...valid, travellerName: " A " }, TODAY).travellerName).toBeDefined();
    expect(validateBooking({ ...valid, travellerName: "a".repeat(81) }, TODAY).travellerName).toBeDefined();
    expect(validateBooking({ ...valid, travellerName: "  Al  " }, TODAY).travellerName).toBeUndefined();
  });

  it("B3: allows 1-9 travellers, rejects 0, fractions and 10+", () => {
    expect(validateBooking({ ...valid, travellers: 9 }, TODAY).travellers).toBeUndefined();
    expect(validateBooking({ ...valid, travellers: 0 }, TODAY).travellers).toBeDefined();
    expect(validateBooking({ ...valid, travellers: 1.5 }, TODAY).travellers).toBeDefined();
    expect(validateBooking({ ...valid, travellers: 10 }, TODAY).travellers).toBe(GROUP_MESSAGE);
  });

  it("B4: rejects malformed, impossible and too-soon dates", () => {
    expect(validateBooking({ ...valid, departureDate: "" }, TODAY).departureDate).toBeDefined();
    expect(validateBooking({ ...valid, departureDate: "2026-02-31" }, TODAY).departureDate).toBeDefined();
    expect(validateBooking({ ...valid, departureDate: "2026-06-14" }, TODAY).departureDate).toBeDefined();
  });
});

describe("earliestDepartureDate", () => {
  it("adds 14 days, crossing month boundaries", () => {
    expect(earliestDepartureDate("2026-06-20")).toBe("2026-07-04");
  });
});

describe("estimateTotalUsd", () => {
  it("B6: multiplies price by travellers", () => {
    expect(estimateTotalUsd(packages[0], 3)).toBe(packages[0].priceFromUsd * 3);
  });
});

describe("canTransition", () => {
  it("B7: allows only draft→confirmed/cancelled and confirmed→cancelled", () => {
    expect(canTransition("draft", "confirmed")).toBe(true);
    expect(canTransition("draft", "cancelled")).toBe(true);
    expect(canTransition("confirmed", "cancelled")).toBe(true);
    expect(canTransition("confirmed", "draft")).toBe(false);
    expect(canTransition("cancelled", "confirmed")).toBe(false);
    expect(canTransition("cancelled", "draft")).toBe(false);
  });
});

describe("bookingReference", () => {
  it("B8: WL- plus first 6 chars uppercased", () => {
    expect(bookingReference("7f3a9c12-xyz")).toBe("WL-7F3A9C");
  });
});
