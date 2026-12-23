import React, { useEffect, useState } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

interface CountdownTimerProps {
  targetISO?: string;
}

function computeTimeLeft(targetTimestamp: number): TimeLeft {
  const diff = targetTimestamp - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, reached: false };
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  targetISO = '2027-01-30T10:00:00+07:00',
}) => {
  const targetTimestamp = new Date(targetISO).getTime();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    computeTimeLeft(targetTimestamp)
  );

  useEffect(() => {
    setTimeLeft(computeTimeLeft(targetTimestamp));
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(targetTimestamp));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetTimestamp]);

  if (timeLeft.reached) {
    return (
      <div className="py-4 text-center">
        <p className="font-editorial italic text-base" style={{ color: 'var(--crimson)' }}>
          Hari bahagia telah tiba. Terima kasih atas doa dan kehadirannya.
        </p>
      </div>
    );
  }

  const units = [
    { label: 'Hari', value: String(timeLeft.days).padStart(2, '0') },
    { label: 'Jam', value: String(timeLeft.hours).padStart(2, '0') },
    { label: 'Menit', value: String(timeLeft.minutes).padStart(2, '0') },
    { label: 'Detik', value: String(timeLeft.seconds).padStart(2, '0') },
  ];

  return (
    <div className="mx-auto grid w-full max-w-[330px] grid-cols-4 gap-2 sm:gap-2.5">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="flex flex-col items-center justify-center rounded-xl border px-1.5 py-3.5 shadow-[0_4px_14px_rgba(74,27,39,0.06)]"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--silk-ivory) 88%, white)',
            borderColor: 'color-mix(in srgb, var(--gold) 65%, transparent)',
          }}
        >
          <div
            className="font-display tabular-nums text-[22px] font-semibold leading-none sm:text-[26px]"
            style={{ color: 'var(--crimson)' }}
          >
            {unit.value}
          </div>
          <div
            className="font-display mt-2 text-[9.5px] font-medium tracking-[0.16em] uppercase"
            style={{ color: 'var(--ink-muted)' }}
          >
            {unit.label}
          </div>
        </div>
      ))}
    </div>
  );
};
