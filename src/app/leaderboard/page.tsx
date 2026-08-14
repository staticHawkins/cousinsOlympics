import Leaderboard from "@/components/leaderboard/Leaderboard";
import AppShell from "@/components/ui/AppShell";

export default function LeaderboardPage() {
  return (
    <AppShell
      eyebrow="Live Scores"
      title={
        <>
          The <span className="text-[var(--red)]">Board</span> 📊
        </>
      }
    >
      <Leaderboard />
    </AppShell>
  );
}
