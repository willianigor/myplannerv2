import type { Recommendation } from "@/domain/types";
import { getMetricToneLabel } from "@/domain/presenters";
import { Badge } from "@/components/ui/badge";

type RecommendationStackProps = {
  items: Recommendation[];
};

export function RecommendationStack({ items }: RecommendationStackProps) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="surface-inset rounded-[24px] px-5 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor:
                    item.tone === "positive"
                      ? "var(--accent)"
                      : item.tone === "warning"
                        ? "var(--gold)"
                        : item.tone === "critical"
                          ? "var(--danger)"
                          : "var(--text-muted)",
                }}
              />
              <p className="text-sm font-medium text-[var(--text-primary)]">{item.title}</p>
            </div>
            <Badge tone={item.tone}>{getMetricToneLabel(item.tone)}</Badge>
          </div>
          <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{item.body}</p>
        </div>
      ))}
    </div>
  );
}
