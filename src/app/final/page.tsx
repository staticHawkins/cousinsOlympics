import ChampionshipFinal from "@/components/final/ChampionshipFinal";
import AppShell from "@/components/ui/AppShell";

export default function FinalPage() {
  return (
    <AppShell
      eyebrow="Top 3 · Winner Takes All"
      title={
        <>
          The <span className="text-[var(--red)]">Final</span> 🏆
        </>
      }
    >
      <ChampionshipFinal />
    </AppShell>
  );
}
