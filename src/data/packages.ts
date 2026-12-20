import type { HolidayPackage } from "../types/travel";

// Mock catalogue. No backend in this POC: this file IS the data layer.
export const packages: HolidayPackage[] = [
  {
    id: "bali-beach-escape",
    title: "Bali Beach Escape",
    destination: "Bali, Indonesia",
    category: "beach",
    nights: 7,
    priceFromUsd: 1299,
    highlights: [
      "Seminyak beachfront villa",
      "Uluwatu sunset temple tour",
      "Daily breakfast",
    ],
  },
  {
    id: "kyoto-culture-trail",
    title: "Kyoto Culture Trail",
    destination: "Kyoto, Japan",
    category: "culture",
    nights: 5,
    priceFromUsd: 1899,
    highlights: [
      "Tea ceremony in Gion",
      "Fushimi Inari early-morning walk",
      "Ryokan night with kaiseki dinner",
    ],
  },
  {
    id: "patagonia-trek",
    title: "Patagonia Trek",
    destination: "Torres del Paine, Chile",
    category: "adventure",
    nights: 9,
    priceFromUsd: 2799,
    highlights: ["Guided W Trek", "Refugio stays", "Glacier Grey boat trip"],
  },
];
