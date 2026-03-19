import type { PreferenceGroup } from "@/domain/types";

type PreferenceGroupCardProps = {
  group: PreferenceGroup;
};

export function PreferenceGroupCard({ group }: PreferenceGroupCardProps) {
  return (
    <div className="surface-panel premium-outline relative overflow-hidden rounded-[30px] p-5">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,var(--accent-soft),transparent)] opacity-70" />
      <p className="relative text-[11px] uppercase tracking-[0.3em] text-[var(--text-muted)]">{group.title}</p>
      <h3 className="mt-3 font-display text-3xl text-[var(--text-primary)]">{group.description}</h3>
      <div className="mt-5 space-y-3">
        {group.items.map((item) => (
          <div key={item.id} className="surface-inset rounded-[22px] px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
              <p className="rounded-full bg-[var(--surface-elevated)] px-3 py-1 text-sm text-[var(--accent)]">
                {item.value}
              </p>
            </div>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{item.helper}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
