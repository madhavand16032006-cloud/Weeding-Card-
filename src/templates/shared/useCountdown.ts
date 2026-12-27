import { useEffect, useState } from 'react';

export interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export function useCountdown(targetDate: string): CountdownValues {
  const calc = (): CountdownValues => {
    const parsed = new Date(`${targetDate}T08:00:00`).getTime();
    if (Number.isNaN(parsed)) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
    }
    const diff = parsed - Date.now();
    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    }
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff / 3600000) % 24),
      minutes: Math.floor((diff / 60000) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      isPast: false,
    };
  };

  const [values, setValues] = useState<CountdownValues>(calc);

  useEffect(() => {
    setValues(calc());
    const id = window.setInterval(() => setValues(calc()), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetDate]);

  return values;
}
