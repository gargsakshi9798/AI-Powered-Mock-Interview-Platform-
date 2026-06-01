import { useEffect, useState } from "react";

export default function Timer({ seconds, isRunning, onTimeUp }) {
  const [timeLeft, setTimeLeft] = useState(seconds);

  useEffect(() => {
    setTimeLeft(seconds);
  }, [seconds]);

  useEffect(() => {
    if (!isRunning) return;

    if (timeLeft <= 0) {
      onTimeUp?.();
      return;
    }

    const timeoutId = setTimeout(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [timeLeft, isRunning, onTimeUp]);

  const percentage = seconds ? (timeLeft / seconds) * 100 : 0;
  const isDanger = timeLeft <= 10;

  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-semibold text-slate-700">Time Left</span>
        <span className={isDanger ? "font-bold text-red-600" : "font-bold text-slate-700"}>
          {timeLeft}s
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all ${isDanger ? "bg-red-500" : "bg-green-500"}`}
          style={{ width: `${Math.max(0, percentage)}%` }}
        />
      </div>
    </div>
  );
}
