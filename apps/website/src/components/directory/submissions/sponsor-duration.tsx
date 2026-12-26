import { memo } from "react";
import {
  SPONSOR_DURATIONS,
  type SponsorDurationConfig,
} from "@/config/pricing";
import { PlanCard } from "../directory-form-controls";

export const SponsorDuration = memo(function SponsorDuration({
  selected,
  onSelect,
}: {
  selected: SponsorDurationConfig;
  onSelect: (plan: SponsorDurationConfig) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 flex w-full items-center justify-between gap-2 pt-5 font-mono text-xs font-semibold">
        <span className="inline-flex items-center gap-2 tracking-wider uppercase">
          <span className="grid size-5 shrink-0 place-items-center rounded-full border bg-subtle">
            2
          </span>
          Sponsorship Duration
        </span>
        <span className="text-right text-ink-2">One-time payment</span>
      </legend>
      <div className="grid gap-2.5 sm:grid-cols-3">
        {SPONSOR_DURATIONS.map((d) => (
          <PlanCard
            key={d.id}
            tone={d.tone}
            tag={d.badge}
            name={d.label}
            price={d.price}
            note={d.monthlySub}
            active={selected.id === d.id}
            onSelect={() => onSelect(d)}
          />
        ))}
      </div>
    </fieldset>
  );
});
