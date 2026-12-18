import { useEffect, useState } from "react";

interface Props {
  date: string; // the wedding date from the invitation
  color: string; // accent color of the design
}

// Splits the milliseconds left into days, hours, minutes and seconds.
function timeLeft(target: number) {
  const ms = Math.max(0, target - Date.now());
  return {
    done: ms === 0,
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor(ms / 3_600_000) % 24,
    minutes: Math.floor(ms / 60_000) % 60,
    seconds: Math.floor(ms / 1000) % 60,
  };
}

// Live countdown to the wedding, shown under the invitation. Ticks every second.
export function Countdown({ date, color }: Props) {
  const target = new Date(date).getTime();
  const [left, setLeft] = useState(() => timeLeft(target));

  useEffect(() => {
    const timer = setInterval(() => setLeft(timeLeft(target)), 1000);
    return () => clearInterval(timer); // stop the timer when the page closes
  }, [target]);

  if (Number.isNaN(target)) return null;

  if (left.done) {
    return (
      <div className="countdown countdown-done" style={{ borderColor: color }}>
        🎉 The big day is here!
      </div>
    );
  }

  const parts = [
    { label: "Days", value: left.days },
    { label: "Hours", value: left.hours },
    { label: "Minutes", value: left.minutes },
    { label: "Seconds", value: left.seconds },
  ];

  return (
    <div className="countdown" aria-label="Time left until the wedding">
      <p className="countdown-title">Counting down to the big day</p>
      <div className="countdown-row">
        {parts.map((p) => (
          <div key={p.label} className="countdown-box">
            <span className="countdown-value" style={{ color }}>
              {String(p.value).padStart(2, "0")}
            </span>
            <span className="countdown-label">{p.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
