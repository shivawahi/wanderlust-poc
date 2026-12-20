// Domain types for the Wanderlust Travel POC.
// Single source of truth: components, mock data and skills all import from here.

export type PackageCategory = "beach" | "city" | "adventure" | "culture";

export interface HolidayPackage {
  id: string; // kebab-case slug, e.g. "bali-beach-escape"
  title: string;
  destination: string;
  category: PackageCategory;
  nights: number;
  priceFromUsd: number; // per person, whole dollars
  highlights: string[];
}

export type BookingStatus = "draft" | "confirmed" | "cancelled";

export interface Booking {
  id: string;
  packageId: HolidayPackage["id"];
  travellerName: string;
  travellers: number;
  departureDate: string; // ISO date, YYYY-MM-DD
  status: BookingStatus;
}
