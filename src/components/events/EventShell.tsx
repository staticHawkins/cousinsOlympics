"use client";

export type RankRow = {
  id: string;
  name: string;
  /** Formatted score/time, or a short status word. */
  value: string;
  muted?: boolean;
};

interface EventShellProps {
  /** One-line reminder of the rules. The page header already carries the name. */
  blurb: string;
  complete?: boolean;
  /** Live order as scores are entered — already sorted best-first. */
  ranking?: RankRow[];
  rankingLabel?: string;
  /** Rules / how-it-works copy for the rail. */
  rules?: React.ReactNode;
  /** Finalize button and friends — sticky beside the entry grid on desktop. */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Two-pane event screen: score entry on the left, a live standings rail and
 * the finalize action on the right. Collapses to a single column on phones,
 * where the rail simply follows the entry list.
 */
export default function EventShell({
  blurb,
  complete,
  ranking,
  rankingLabel = "Live Order",
  rules,
  footer,
  children,
}: EventShellProps) {
  return (
    <div className="grid gap-5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23rem]">
      <div className="min-w-0">
        <p className="text-[#8a7550] text-sm md:text-lg mb-5 md:mb-6">{blurb}</p>

        {complete && (
          <div
            className="panel p-4 mb-5 flex items-center justify-center gap-3"
            style={{ borderColor: "var(--green)" }}
          >
            <span className="text-2xl">✅</span>
            <p className="display text-2xl" style={{ color: "var(--green)" }}>
              Event Complete
            </p>
          </div>
        )}

        {children}
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start space-y-4">
        {ranking && ranking.length > 0 && (
          <div className="panel p-4 md:p-5">
            <p className="eyebrow text-[#8a7550] mb-3">{rankingLabel}</p>
            <ol>
              {ranking.map((row, i) => (
                <li
                  key={row.id}
                  className="flex items-center gap-3 py-2 border-b border-dashed last:border-b-0"
                  style={{ borderColor: "var(--line)", opacity: row.muted ? 0.5 : 1 }}
                >
                  <span
                    className="display text-xl w-5 text-center tnum leading-none"
                    style={{ color: !row.muted && i < 3 ? "var(--gold-deep)" : "#c3ad7f" }}
                  >
                    {row.muted ? "–" : i + 1}
                  </span>
                  <span className="display text-xl flex-1 leading-none truncate">{row.name}</span>
                  <span className="display text-xl tnum leading-none text-[var(--red)]">
                    {row.value}
                  </span>
                </li>
              ))}
            </ol>
            <p className="eyebrow text-[#b6a074] mt-3" style={{ fontSize: "0.55rem" }}>
              5 · 3 · 2 pts for the podium, 1 pt for finishing
            </p>
          </div>
        )}

        {rules && <div className="panel p-4 md:p-5 text-sm text-[#6f5f3d] leading-relaxed">{rules}</div>}

        {footer}
      </aside>
    </div>
  );
}
