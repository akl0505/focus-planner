import * as React from 'react';

/**
 * Returns the current Date and updates every 30 seconds so time displays stay accurate.
 */
export function useCurrentTime(): Date {
  const [now, setNow] = React.useState<Date>(() => new Date());

  React.useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 30_000);

    return () => window.clearInterval(intervalId);
  }, []);

  return now;
}
