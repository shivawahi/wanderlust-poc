import { packages as catalogue } from "../../data/packages";
import type { Booking, BookingStatus, HolidayPackage } from "../../types/travel";

export type BookingInput = Omit<Booking, "id" | "status">;
export type BookingErrors = Partial<Record<keyof Booking, string>>;

export const MIN_DAYS_BEFORE_DEPARTURE = 14;
export const MAX_ONLINE_TRAVELLERS = 9;
export const GROUP_MESSAGE = "Groups of 10+: contact our team";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function parseIsoDate(value: string): number | null {
  if (!ISO_DATE.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(time)) return null;
  // Reject rollovers such as 2026-02-31.
  return new Date(time).toISOString().slice(0, 10) === value ? time : null;
}

export function earliestDepartureDate(today: string): string {
  const time = parseIsoDate(today);
  if (time === null) return today;
  return new Date(time + MIN_DAYS_BEFORE_DEPARTURE * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

export function validateBooking(
  input: BookingInput,
  today: string,
  available: HolidayPackage[] = catalogue,
): BookingErrors {
  const errors: BookingErrors = {};

  if (!available.some((p) => p.id === input.packageId)) {
    errors.packageId = "Choose a holiday package.";
  }

  const name = input.travellerName.trim();
  if (name.length < 2 || name.length > 80) {
    errors.travellerName = "Enter a name between 2 and 80 characters.";
  }

  if (!Number.isInteger(input.travellers) || input.travellers < 1) {
    errors.travellers = "Enter a whole number of travellers from 1 to 9.";
  } else if (input.travellers > MAX_ONLINE_TRAVELLERS) {
    errors.travellers = GROUP_MESSAGE;
  }

  const departure = parseIsoDate(input.departureDate);
  const earliest = parseIsoDate(earliestDepartureDate(today));
  if (departure === null) {
    errors.departureDate = "Enter a valid departure date.";
  } else if (earliest !== null && departure < earliest) {
    errors.departureDate = `Departure must be at least ${MIN_DAYS_BEFORE_DEPARTURE} days from today.`;
  }

  return errors;
}

export function estimateTotalUsd(pkg: HolidayPackage, travellers: number): number {
  return pkg.priceFromUsd * travellers;
}

const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  draft: ["confirmed", "cancelled"],
  confirmed: ["cancelled"],
  cancelled: [],
};

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function bookingReference(id: Booking["id"]): string {
  return `WL-${id.slice(0, 6).toUpperCase()}`;
}
