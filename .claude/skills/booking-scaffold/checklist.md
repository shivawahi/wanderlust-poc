# Booking component review checklist (things a script can't judge)

1. **One job.** The component does one thing (form, summary, ticket, itinerary). Under ~150 lines.
2. **Domain types.** Props use `Booking`, `HolidayPackage` or `Pick<...>` of them, not hand-made look-alikes.
3. **Rules applied.** Every booking rule (B1–B10) that affects this component is applied, and the logic lives in `bookingRules.ts`.
4. **State.** Only real input state is in `useState`; totals, errors and labels are derived during render.
5. **Form behaviour.** Controlled inputs, each with `<label htmlFor>`; validate on submit; errors next to their field (B10).
6. **Copy.** Prices use "from"; nothing promises availability or confirmation that the POC can't deliver.
7. **Tests.** Each rule visible to the user has a test that goes through the UI (`getByRole`/`getByLabelText` + `userEvent`); each rule function has a unit test with both the passing and the failing case.
8. **Determinism.** Tests pass a fixed `today`; no test depends on the real clock.
9. **Accessibility.** One heading per section; buttons say what they do ("Confirm booking", not "Submit").