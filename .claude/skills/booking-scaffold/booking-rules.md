# Booking business rules (mock, but enforced as if real)

| # | Rule | Where to enforce |
|---|---|---|
| B1 | `packageId` must exist in `packages` (`src/data/packages.ts`). | rules function + UI error |
| B2 | `travellerName` is required: trimmed, 2–80 characters. | rules function + field error |
| B3 | `travellers` is a whole number from 1 to 9. For 10 or more, show "Groups of 10+: contact our team" instead of the form. | rules function + UI |
| B4 | `departureDate` is an ISO `YYYY-MM-DD` date at least 14 days after today. | rules function + field error |
| B5 | Today's date is passed in (prop or function argument, e.g. `today: string`), never read with `new Date()` inside a component, so tests are deterministic. | component signature |
| B6 | Estimated total = `priceFromUsd × travellers`, shown as "Estimated total from $X" (it's a "from" price). Format with `Intl.NumberFormat` at render. | rules function + UI |
| B7 | Status changes: `draft → confirmed`, `draft → cancelled`, `confirmed → cancelled`. `cancelled` is final. Anything else is rejected. | rules function |
| B8 | A booking reference is shown as `WL-` + the first 6 characters of `id`, uppercased (e.g. `WL-7F3A9C`). | rules function + ticket UI |
| B9 | No payment fields. Show "Payment is handled offline in this POC." where a checkout would be. | UI |
| B10 | Each form error is linked to its input with `aria-describedby`, and the input gets `aria-invalid="true"`. | UI |

Suggested function signatures for `src/features/booking/bookingRules.ts`:
```ts
validateBooking(input: Omit<Booking, 'id' | 'status'>, today: string): Partial<Record<keyof Booking, string>>
estimateTotalUsd(pkg: HolidayPackage, travellers: number): number
canTransition(from: BookingStatus, to: BookingStatus): boolean
bookingReference(id: Booking['id']): string
```