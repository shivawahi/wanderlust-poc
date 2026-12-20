import { useState } from 'react';
import { packages } from './data/packages';
import { BookingForm } from './features/booking/BookingForm';
import { PackageCard } from './features/packages/PackageCard';
import type { HolidayPackage } from './types/travel';

interface AppProps {
  /** ISO date YYYY-MM-DD, supplied by main.tsx so the app stays deterministic in tests. */
  today: string;
}

export default function App({ today }: AppProps) {
  const [selectedId, setSelectedId] = useState<HolidayPackage['id']>();

  return (
    <main className="layout">
      <h1>Wanderlust Travel</h1>
      <p>Holiday packages (mock data)</p>
      <section className="grid">
        {packages.map((pkg) => (
          <PackageCard key={pkg.id} pkg={pkg} onSelect={setSelectedId} />
        ))}
      </section>
      <BookingForm
        key={selectedId ?? 'none'}
        packages={packages}
        today={today}
        initialPackageId={selectedId}
      />
    </main>
  );
}
