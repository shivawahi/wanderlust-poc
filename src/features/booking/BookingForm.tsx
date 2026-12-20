import { useId, useState } from "react";
import type { FormEvent } from "react";
import type { Booking, HolidayPackage } from "../../types/travel";
import styles from "./BookingForm.module.css";
import {
  earliestDepartureDate,
  estimateTotalUsd,
  GROUP_MESSAGE,
  MAX_ONLINE_TRAVELLERS,
  validateBooking,
} from "./bookingRules";
import type { BookingErrors, BookingInput } from "./bookingRules";

interface BookingFormProps {
  packages: HolidayPackage[];
  /** ISO date YYYY-MM-DD; passed in so behaviour is deterministic. */
  today: string;
  initialPackageId?: HolidayPackage["id"];
  onSubmit?: (input: BookingInput) => void;
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function BookingForm({ packages, today, initialPackageId, onSubmit }: BookingFormProps) {
  const uid = useId();
  const [packageId, setPackageId] = useState<Booking["packageId"]>(initialPackageId ?? "");
  const [travellerName, setTravellerName] = useState("");
  const [travellers, setTravellers] = useState("1");
  const [departureDate, setDepartureDate] = useState("");
  const [errors, setErrors] = useState<BookingErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const travellerCount = Number(travellers);
  const selected = packages.find((p) => p.id === packageId);
  const showTotal = selected !== undefined && Number.isInteger(travellerCount) && travellerCount >= 1;
  const isGroup = Number.isInteger(travellerCount) && travellerCount > MAX_ONLINE_TRAVELLERS;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const input: BookingInput = { packageId, travellerName: travellerName.trim(), travellers: travellerCount, departureDate };
    const found = validateBooking(input, today, packages);
    setErrors(found);
    setSubmitted(false);
    if (Object.keys(found).length === 0) {
      onSubmit?.(input);
      setSubmitted(true);
    }
  }

  function field(name: keyof BookingInput) {
    const message = errors[name];
    return {
      id: `${uid}-${name}`,
      "aria-invalid": message ? (true as const) : undefined,
      "aria-describedby": message ? `${uid}-${name}-error` : undefined,
    };
  }

  function error(name: keyof BookingInput) {
    const message = errors[name];
    return message ? (
      <p id={`${uid}-${name}-error`} className={styles.error}>{message}</p>
    ) : null;
  }

  if (isGroup && errors.travellers === GROUP_MESSAGE) {
    return (
      <section className={styles.root} aria-labelledby={`${uid}-heading`}>
        <h2 id={`${uid}-heading`}>Book your holiday</h2>
        <p role="status">{GROUP_MESSAGE}</p>
        <button type="button" onClick={() => { setTravellers("1"); setErrors({}); }}>
          Change number of travellers
        </button>
      </section>
    );
  }

  return (
    <section className={styles.root} aria-labelledby={`${uid}-heading`}>
      <h2 id={`${uid}-heading`}>Book your holiday</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label htmlFor={`${uid}-packageId`}>Package</label>
          <select {...field("packageId")} value={packageId} onChange={(e) => setPackageId(e.target.value)}>
            <option value="">Select a package</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
          {error("packageId")}
        </div>
        <div className={styles.field}>
          <label htmlFor={`${uid}-travellerName`}>Traveller name</label>
          <input {...field("travellerName")} type="text" value={travellerName} onChange={(e) => setTravellerName(e.target.value)} />
          {error("travellerName")}
        </div>
        <div className={styles.field}>
          <label htmlFor={`${uid}-travellers`}>Number of travellers</label>
          <input {...field("travellers")} type="number" value={travellers} onChange={(e) => setTravellers(e.target.value)} />
          {error("travellers")}
        </div>
        <div className={styles.field}>
          <label htmlFor={`${uid}-departureDate`}>Departure date</label>
          <input {...field("departureDate")} type="date" min={earliestDepartureDate(today)} value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} />
          {error("departureDate")}
        </div>
        {showTotal && (
          <p className={styles.total}>Estimated total from {usd.format(estimateTotalUsd(selected, travellerCount))}</p>
        )}
        <p className={styles.note}>Payment is handled offline in this POC.</p>
        <button type="submit">Request booking</button>
        {submitted && <p role="status">Booking request saved as a draft.</p>}
      </form>
    </section>
  );
}
