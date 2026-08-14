"use client";

import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { FINAL_TASKS } from "@/lib/types";

function formatElapsed(timestamp: number): string {
  const secs = Math.floor((Date.now() - timestamp) / 1000);
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function ChampionshipFinal() {
  const router = useRouter();
  const { players, finalProgress, completeTask, declareChampion, getTop3, initFinal, phase } =
    useOlympicsStore();

  const top3 = getTop3();

  // Auto-init if not yet started
  if (finalProgress.length === 0 && phase !== "championship") {
    return (
      <div className="min-h-screen bg-[var(--paper)] flex flex-col items-center justify-center px-4 text-center">
        <div className="text-5xl mb-4">🏆</div>
        <h1 className="display text-4xl text-[var(--ink)] mb-2">Championship Final</h1>
        <p className="text-[#8a7550] mb-6">
          The top 3 players compete in the final championship round!
        </p>
        <div className="flex gap-2 justify-center mb-6">
          {top3.map((p, i) => (
            <div key={p.id} className="panel px-4 py-3 text-center">
              <div className="text-2xl">{["🥇", "🥈", "🥉"][i]}</div>
              <div className="display text-xl text-[var(--ink)] mt-1">{p.name}</div>
              <div className="eyebrow tnum text-[#8a7550] mt-0.5">{p.totalPoints} pts</div>
            </div>
          ))}
        </div>
        <button
          onClick={initFinal}
          className="btn-red w-full max-w-xs min-h-16 rounded-none text-lg"
        >
          🚀 Start Championship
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
    if (isTaskDone(playerId, taskId)) return;
    completeTask(playerId, taskId);

    // Check if this player just completed all tasks
    const prog = getProgress(playerId);
    if (!prog) return;
    const updatedDone =
      Object.values({ ...prog.tasks, [taskId]: { completed: true, timestamp: Date.now() } }).filter(
        (t) => t.completed
      ).length;
    if (updatedDone === FINAL_TASKS.length) {
      declareChampion(playerId);
      router.push("/final/champion");
    }
  }

  return (
    <div className="min-h-screen bg-[var(--paper)]">
      {/* Header */}
      <div className="scoreboard px-4 py-5 text-center">
        <div className="text-3xl mb-1">🏆</div>
        <h1 className="display text-2xl">Championship Final</h1>
        <p className="eyebrow text-[var(--gold)] mt-1">First to complete all 5 tasks wins!</p>
      </div>

      <div className="px-3 py-4">
        {/* Player columns */}
        <div className="grid grid-cols-3 gap-2">
          {top3.map((player, idx) => {
            const done = countDone(player.id);
            const isFinished = allDone(player.id);

            return (
              <div
                key={player.id}
                className="panel overflow-hidden"
                style={isFinished ? { borderColor: "var(--gold)", boxShadow: "5px 5px 0 var(--gold)" } : undefined}
              >
                {/* Player header */}
                <div
                  className="px-2 py-3 text-center border-b-2 border-[var(--ink)] text-[var(--paper)]"
                  style={{
                    backgroundColor:
                      idx === 0 ? "var(--gold-deep)" : idx === 1 ? "var(--blue)" : "var(--red-deep)",
                  }}
                >
                  <div className="text-xl">{["🥇", "🥈", "🥉"][idx]}</div>
                  <div className="display text-lg leading-tight">{player.name}</div>
                  <div className="eyebrow tnum opacity-90">
                    {done}/{FINAL_TASKS.length}
                  </div>
                </div>

                {/* Task checkboxes */}
                <div className="p-2 space-y-2">
                  {FINAL_TASKS.map((task) => {
                    const done = isTaskDone(player.id, task.id);
                    const ts = getTaskTimestamp(player.id, task.id);

                    return (
                      <button
                        key={task.id}
                        onClick={() => handleTaskTap(player.id, task.id)}
                        disabled={done}
                        className={`w-full min-h-12 p-2 text-left border-2 transition-all ${
                          done
                            ? "border-[var(--green)]"
                            : "border-[var(--ink)] active:translate-x-0.5 active:translate-y-0.5"
                        }`}
                        style={
                          done
                            ? { backgroundColor: "var(--green)", color: "#fff" }
                            : { backgroundColor: "#fffaf0" }
                        }
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">{done ? "✅" : task.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div
                              className="eyebrow leading-tight"
                              style={{ color: done ? "#fff" : "var(--ink)", fontSize: "0.6rem", letterSpacing: "0.1em" }}
                            >
                              {task.name}
                            </div>
                            {done && ts && (
                              <div className="tnum" style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.6rem" }}>
                                {formatElapsed(ts)} ago
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {isFinished && (
                  <div className="tape block text-center py-2">
                    🏆 DONE!
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
