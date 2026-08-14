"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { FINAL_TASKS } from "@/lib/types";

function formatElapsed(timestamp: number, now: number): string {
  const secs = Math.max(0, Math.floor((now - timestamp) / 1000));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function ChampionshipFinal() {
  const router = useRouter();
  const { finalProgress, completeTask, uncompleteTask, declareChampion, getTop3, initFinal, phase } =
    useOlympicsStore();

  const top3 = getTop3();

  // The "x ago" stamps are relative to right now, so they need a heartbeat.
  // Without one they'd freeze at 0:00 — the tap that clears a task is the
  // last render that label ever gets.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Pre-start: introduce the three finalists, then arm the gauntlet.
  if (finalProgress.length === 0 && phase !== "championship") {
    return (
      <div className="max-w-4xl mx-auto text-center py-6 md:py-12">
        <div className="text-5xl md:text-7xl mb-4">🏆</div>
        <h2 className="display text-4xl md:text-6xl text-[var(--ink)] mb-2">
          The Championship Gauntlet
        </h2>
        <p className="text-[#8a7550] md:text-lg mb-8 max-w-xl mx-auto">
          Top 3 overall go head-to-head-to-head through all five tasks. First to finish task five is
          the Cousins Olympics Champion.
        </p>

        <div className="grid grid-cols-3 gap-3 md:gap-6 mb-8">
          {top3.map((p, i) => (
            <div key={p.id} className="panel px-3 py-5 md:py-8 text-center">
              <div className="text-3xl md:text-5xl">{["🥇", "🥈", "🥉"][i]}</div>
              <div className="display text-xl md:text-4xl text-[var(--ink)] mt-2 truncate">
                {p.name}
              </div>
              <div className="eyebrow tnum text-[#8a7550] mt-1">{p.totalPoints} pts</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {FINAL_TASKS.map((t, i) => (
            <span key={t.id} className="tape">
              {i + 1}. {t.icon} {t.name}
              {t.detail && ` — ${t.detail}`}
            </span>
          ))}
        </div>

        <button
          onClick={initFinal}
          className="btn-red w-full max-w-md min-h-16 md:min-h-20 rounded-none text-lg md:text-2xl"
        >
          🚀 Start the Gauntlet
        </button>
      </div>
    );
  }

  function getProgress(playerId: string) {
    return finalProgress.find((fp) => fp.playerId === playerId);
  }

  function isTaskDone(playerId: string, taskId: string): boolean {
    return getProgress(playerId)?.tasks[taskId]?.completed ?? false;
  }

  function getTaskTimestamp(playerId: string, taskId: string): number | undefined {
    return getProgress(playerId)?.tasks[taskId]?.timestamp;
  }

  function countDone(playerId: string): number {
    const prog = getProgress(playerId);
    if (!prog) return 0;
    return Object.values(prog.tasks).filter((t) => t.completed).length;
  }

  function allDone(playerId: string): boolean {
    return countDone(playerId) === FINAL_TASKS.length;
  }

  function handleTaskTap(playerId: string, taskId: string) {
    // Tapping a cleared task again undoes it, so a mis-tap during a live
    // game doesn't strand the scoreboard.
    if (isTaskDone(playerId, taskId)) {
      uncompleteTask(playerId, taskId);
      return;
    }
    completeTask(playerId, taskId);

    // Check if this player just completed all tasks
    const prog = getProgress(playerId);
    if (!prog) return;
    const updatedDone = Object.values({
      ...prog.tasks,
      [taskId]: { completed: true },
    }).filter((t) => t.completed).length;
    if (updatedDone === FINAL_TASKS.length) {
      declareChampion(playerId);
      router.push("/final/champion");
    }
  }

  const lead = Math.max(...top3.map((p) => countDone(p.id)));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <p className="eyebrow text-[#8a7550]">Tap a task the moment a finalist clears it</p>
        <span className="tape">First to 5 wins it all</span>
      </div>

      <div className="grid grid-cols-3 gap-2 md:gap-6">
        {top3.map((player, idx) => {
          const done = countDone(player.id);
          const isFinished = allDone(player.id);
          const isAhead = done === lead && lead > 0;

          return (
            <div
              key={player.id}
              className="panel overflow-hidden flex flex-col"
              style={
                isFinished
                  ? { borderColor: "var(--gold)", boxShadow: "5px 5px 0 var(--gold)" }
                  : isAhead
                  ? { boxShadow: "5px 5px 0 var(--red)" }
                  : undefined
              }
            >
              {/* Player header */}
              <div
                className="px-2 md:px-4 py-3 md:py-5 text-center border-b-2 border-[var(--ink)] text-[var(--paper)]"
                style={{
                  backgroundColor:
                    idx === 0 ? "var(--gold-deep)" : idx === 1 ? "var(--blue)" : "var(--red-deep)",
                }}
              >
                <div className="text-xl md:text-3xl">{["🥇", "🥈", "🥉"][idx]}</div>
                <div className="display text-lg md:text-4xl leading-tight truncate">
                  {player.name}
                </div>
                <div className="eyebrow tnum opacity-90 mt-0.5">
                  {done}/{FINAL_TASKS.length}
                </div>
                {isAhead && !isFinished && (
                  <div className="eyebrow mt-1.5" style={{ fontSize: "0.55rem" }}>
                    ▲ Out in front
                  </div>
                )}
              </div>

              {/* Progress bar */}
              <div className="flex gap-px" style={{ backgroundColor: "var(--line)" }}>
                {FINAL_TASKS.map((t) => (
                  <div
                    key={t.id}
                    className="flex-1 h-1.5 md:h-2"
                    style={{
                      backgroundColor: isTaskDone(player.id, t.id)
                        ? "var(--green)"
                        : "var(--paper-2)",
                    }}
                  />
                ))}
              </div>

              {/* Task checkboxes */}
              <div className="p-2 md:p-4 space-y-2 md:space-y-3 flex-1">
                {FINAL_TASKS.map((task, ti) => {
                  const taskDone = isTaskDone(player.id, task.id);
                  const ts = getTaskTimestamp(player.id, task.id);
                  // Tasks run in order — the next one is the only live target.
                  const isNext = !taskDone && ti === done;

                  return (
                    <button
                      key={task.id}
                      onClick={() => handleTaskTap(player.id, task.id)}
                      title={taskDone ? "Tap to undo" : undefined}
                      className={`w-full min-h-12 md:min-h-20 p-2 md:p-3 text-left border-2 transition-all ${
                        taskDone
                          ? "border-[var(--green)] active:translate-x-0.5 active:translate-y-0.5"
                          : "border-[var(--ink)] active:translate-x-0.5 active:translate-y-0.5 hover:-translate-y-0.5"
                      }`}
                      style={
                        taskDone
                          ? { backgroundColor: "var(--green)", color: "#fff" }
                          : isNext
                          ? { backgroundColor: "#fffaf0", boxShadow: "3px 3px 0 var(--gold)" }
                          : { backgroundColor: "#fffaf0", opacity: 0.6 }
                      }
                    >
                      <div className="flex items-center gap-1.5 md:gap-3">
                        <span className="text-base md:text-3xl">
                          {taskDone ? "✅" : task.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div
                            className="eyebrow leading-tight md:text-sm"
                            style={{
                              color: taskDone ? "#fff" : "var(--ink)",
                              fontSize: undefined,
                              letterSpacing: "0.1em",
                            }}
                          >
                            <span className="md:hidden" style={{ fontSize: "0.6rem" }}>
                              {task.name}
                            </span>
                            <span className="hidden md:inline">
                              {ti + 1}. {task.name}
                            </span>
                          </div>
                          {task.detail && (
                            <div
                              className="tnum leading-tight"
                              style={{
                                color: taskDone ? "rgba(255,255,255,0.85)" : "#8a7550",
                                fontSize: "0.6rem",
                              }}
                            >
                              {task.detail}
                            </div>
                          )}
                          {taskDone && ts && (
                            <div
                              className="tnum"
                              style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.6rem" }}
                            >
                              {formatElapsed(ts, now)} ago
                            </div>
                          )}
                          {isNext && (
                            <div
                              className="eyebrow text-[var(--red)] mt-0.5 hidden md:block"
                              style={{ fontSize: "0.55rem" }}
                            >
                              Up now
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {isFinished && <div className="tape block text-center py-2 md:py-3">🏆 DONE!</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
