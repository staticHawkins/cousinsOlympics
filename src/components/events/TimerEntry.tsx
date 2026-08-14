"use client";

import { useEffect, useRef, useState } from "react";

interface TimerEntryProps {
  /** Recorded time in seconds. 0 means nothing recorded yet. */
  seconds: number;
  disabled?: boolean;
  onChange: (seconds: number) => void;
  /**
   * Apply a relative change. Provided by parents so the ± nudges resolve
   * against live store state instead of the `seconds` this render captured —
   * rapid taps would otherwise all read the same stale value.
   */
  onAdjust?: (delta: number) => void;
  /** Extra controls rendered under the timer (e.g. a penalty button). */
  children?: React.ReactNode;
}

function format(ms: number): string {
  const total = ms / 1000;
  if (total >= 60) {
    const m = Math.floor(total / 60);
    const s = total - m * 60;
    return `${m}:${s.toFixed(1).padStart(4, "0")}`;
  }
  return total.toFixed(1);
}

/**
 * Stopwatch for the time-scored events: tap Start when they go, Stop when
 * they finish, and the time lands in the store — no typing. Manual entry
 * stays available behind the ✎ toggle for phone-stopwatch times and fixes.
 */
export default function TimerEntry({
  seconds,
  disabled,
  onChange,
  onAdjust,
  children,
}: TimerEntryProps) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [manual, setManual] = useState(false);
  const startRef = useRef(0);

  // Finalizing the event freezes the clock — derived, so no effect is needed
  // to chase the `disabled` prop.
  const ticking = running && !disabled;

  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => setElapsed(Date.now() - startRef.current), 50);
    return () => clearInterval(id);
  }, [ticking]);

  function start() {
    startRef.current = Date.now();
    setElapsed(0);
    setRunning(true);
  }

  function stop() {
    const ms = Date.now() - startRef.current;
    setRunning(false);
    setElapsed(ms);
    onChange(Math.round(ms / 100) / 10);
  }

  function handleTimeChange(value: string) {
    const parsed = parseFloat(value);
    if (isNaN(parsed) || parsed < 0) return;
    onChange(Math.round(parsed * 10) / 10);
  }

  function adjust(delta: number) {
    if (onAdjust) {
      onAdjust(delta);
      return;
    }
    onChange(Math.max(0, Math.round((seconds + delta) * 10) / 10));
  }

  const shown = ticking ? format(elapsed) : seconds > 0 ? seconds.toFixed(1) : "0.0";
  const hasTime = seconds > 0;

  return (
    <div className="mt-2">
      {/* Clock face */}
      <div
        className="border-2 border-[var(--ink)] px-3 py-2 text-center"
        style={{
          backgroundColor: ticking ? "var(--ink)" : "#fffaf0",
          color: ticking ? "var(--gold)" : hasTime ? "var(--red)" : "#c3ad7f",
        }}
      >
        <span className="display tnum text-4xl md:text-5xl leading-none">{shown}</span>
        <span className="eyebrow ml-1.5">sec</span>
      </div>

      {/* Transport */}
      <div className="flex gap-2 mt-2">
        {ticking ? (
          <button
            onClick={stop}
            className="btn-red flex-1 min-h-12 rounded-none text-lg"
            style={{ boxShadow: "3px 3px 0 var(--ink)" }}
          >
            ■ Stop
          </button>
        ) : (
          <button
            onClick={start}
            disabled={disabled}
            className="btn-ink flex-1 min-h-12 rounded-none text-lg"
            style={{ boxShadow: "3px 3px 0 var(--gold)" }}
          >
            {hasTime ? "↻ Redo" : "▶ Start"}
          </button>
        )}
        <button
          onClick={() => setManual((m) => !m)}
          disabled={disabled || ticking}
          className="btn-outline w-12 min-h-12 rounded-none flex items-center justify-center"
          aria-label="Enter time by hand"
          aria-pressed={manual}
          style={manual ? { backgroundColor: "var(--paper-3)" } : undefined}
        >
          ✎
        </button>
      </div>

      {/* Manual fallback */}
      {manual && !ticking && (
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => adjust(-0.1)}
            disabled={disabled}
            className="w-11 h-11 border-2 border-[var(--ink)] bg-[#fffaf0] text-[var(--ink)] display text-2xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
          >
            −
          </button>
          <input
            type="number"
            value={seconds === 0 ? "" : seconds}
            onChange={(e) => handleTimeChange(e.target.value)}
            disabled={disabled}
            placeholder="0.0"
            step="0.1"
            min="0"
            className="flex-1 min-w-0 min-h-11 border-2 border-[var(--ink)] px-3 text-center text-xl display tnum text-[var(--red)] bg-[#fffaf0] focus:outline-none"
          />
          <span className="eyebrow text-[#8a7550]">sec</span>
          <button
            onClick={() => adjust(0.1)}
            disabled={disabled}
            className="w-11 h-11 border-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] display text-2xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
          >
            +
          </button>
        </div>
      )}

      {children}
    </div>
  );
}
