"use client";

import { useEffect, useRef, useState } from "react";

interface CountdownTimerProps {
  /** Length of the round in seconds. */
  duration: number;
  label?: string;
}

/**
 * Round clock for events played against a time limit. Counts down, goes red
 * in the last ten seconds, and holds at TIME on zero so the organizer can
 * see the round ended rather than guessing.
 */
export default function CountdownTimer({ duration, label = "Round clock" }: CountdownTimerProps) {
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(duration * 1000);
  const endRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = endRef.current - Date.now();
      if (left <= 0) {
        setRemaining(0);
        setRunning(false);
      } else {
        setRemaining(left);
      }
    }, 50);
    return () => clearInterval(id);
  }, [running]);

  function start() {
    endRef.current = Date.now() + (remaining > 0 ? remaining : duration * 1000);
    if (remaining <= 0) setRemaining(duration * 1000);
    setRunning(true);
  }

  function pause() {
    setRemaining(Math.max(0, endRef.current - Date.now()));
    setRunning(false);
  }

  function reset() {
    setRunning(false);
    setRemaining(duration * 1000);
  }

  const done = remaining <= 0;
  const urgent = !done && remaining <= 10_000;
  const secs = (remaining / 1000).toFixed(1);

  return (
    <div
      className="border-2 border-[var(--ink)] px-3 py-2 mb-3 flex items-center gap-3"
      style={{
        backgroundColor: done ? "var(--red)" : running ? "var(--ink)" : "var(--paper-2)",
      }}
    >
      <div className="flex-1 min-w-0">
        <p
          className="eyebrow"
          style={{ color: done ? "#fff" : running ? "var(--gold)" : "#8a7550" }}
        >
          {done ? "Time!" : label}
        </p>
        <p
          className="display tnum text-3xl leading-none mt-0.5"
          style={{
            color: done ? "#fff" : urgent ? "var(--gold)" : running ? "var(--paper)" : "var(--ink)",
          }}
        >
          {done ? "0.0" : secs}
        </p>
      </div>

      {running ? (
        <button
          onClick={pause}
          className="btn-outline min-h-10 px-3 rounded-none"
          style={{ borderColor: "var(--gold)", color: "var(--gold)" }}
        >
          ❚❚ Pause
        </button>
      ) : (
        <button onClick={start} className="btn-ink min-h-10 px-3 rounded-none">
          {done ? "↻ Again" : remaining < duration * 1000 ? "▶ Resume" : "▶ Start"}
        </button>
      )}
      <button
        onClick={reset}
        className="btn-outline min-h-10 px-3 rounded-none"
        // The panel behind this button changes colour with the clock state,
        // so the outline has to follow or it disappears into the background.
        style={
          done
            ? { borderColor: "#fff", color: "#fff" }
            : running
            ? { borderColor: "var(--gold)", color: "var(--gold)" }
            : undefined
        }
        aria-label="Reset round clock"
      >
        ↺
      </button>
    </div>
  );
}
