import type { HolidayPackage } from "../../types/travel";
import styles from "./PackageCard.module.css";

interface PackageCardProps {
  pkg: HolidayPackage;
  onSelect?: (id: HolidayPackage["id"]) => void;
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function PackageCard({ pkg, onSelect }: PackageCardProps) {
  return (
    <article className={styles.card} aria-labelledby={`pkg-${pkg.id}`}>
      <div className={styles.header}>
        <h2 id={`pkg-${pkg.id}`}>{pkg.title}</h2>
        <span className={styles.badge}>{pkg.category}</span>
      </div>
      <p className={styles.meta}>
        {pkg.destination} · {pkg.nights} nights · from{" "}
        {usd.format(pkg.priceFromUsd)} pp
      </p>
      <ul>
        {pkg.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      {onSelect && (
        <button type="button" onClick={() => onSelect(pkg.id)}>
          Book this package
        </button>
      )}
    </article>
  );
}
