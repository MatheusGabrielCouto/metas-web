import type { GoalHistory } from "@/lib/api";
import { Mark, type MarkKind } from "./marks";
import { CHECKIN, EVENT, longDate, monthName } from "@/lib/format";

/** Encontros e mudanças de rumo, em ordem de data. */
export function GoalTimeline({ goal }: { goal: GoalHistory }) {
  const items = [
    ...goal.checkIns.map((c) => ({ id: c.id, at: `${c.month}-01`, when: monthName(c.month), kind: c.state as MarkKind, label: CHECKIN[c.state], text: c.phrase })),
    ...goal.events.map((e) => ({ id: e.id, at: e.createdAt, when: longDate(e.createdAt), kind: (e.type === "RESUMED" ? "WALKING" : e.type) as MarkKind, label: EVENT[e.type], text: e.note })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  if (!items.length) return null;
  return (
    <ol className="grid gap-6">
      {items.map((item) => (
        <li key={item.id} className="flex gap-4">
          <Mark kind={item.kind} className="size-9 text-haze" />
          <div className="min-w-0">
          <p className="text-base text-haze first-letter:uppercase">{item.when}. {item.label}</p>
          {item.text && <p className="whitespace-pre-line wrap-anywhere">{item.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
