import ChampionshipFinal from "@/components/final/ChampionshipFinal";
import BottomNav from "@/components/ui/BottomNav";

export default function FinalPage() {
  return (
    <div className="flex flex-col min-h-dvh pb-20">
      <div className="scoreboard px-5 py-6 border-b-4 border-[var(--gold)]">
        <p className="eyebrow text-[var(--gold)]">Top 3 · Winner Takes All</p>
        <h1 className="display text-5xl text-[var(--paper)] mt-1">
          The <span className="text-[var(--red)]">Final</span> 🏆
        </h1>
      </div>
      <div className="flex-1 p-4">
        <ChampionshipFinal />
      </div>
      <BottomNav />
    </div>
  );
}
