import type { CheckInState, GoalStatus } from "@/lib/api";

export type MarkKind = CheckInState | GoalStatus | "START" | "EDITED" | "BELL" | "CALENDAR" | "PHONE" | "DOOR";

/** Desenhos do app. Sol, lua e horizonte dizem como a meta está; o texto ao lado diz o mesmo. */
export function Mark({ kind, className = "size-9" }: { kind: MarkKind; className?: string }) {
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const horizon = <path {...line} d="M4 27h32" />;
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden="true">
      {kind === "WALKING" && <><path fill="#f2794b" d="M10.500 27a9.500 9.500 0 0 1 19 0z" />{horizon}<path {...line} d="M20 9.500v3M7.500 14.500l2.200 2.200M32.500 14.500l-2.200 2.200" /></>}
      {kind === "STUCK" && <><path {...line} d="M10.500 27a9.500 9.500 0 0 1 19 0" />{horizon}<path {...line} d="M12 32.500h16" /></>}
      {kind === "DONE" && <><circle cx="20" cy="18" r="9" fill="#f2794b" /><path {...line} d="M8 33h24M20 2.500v3M4.500 18h3M32.500 18h3M9 7l2 2M31 7l-2 2" /></>}
      {kind === "PAUSED" && <><path fill="#c9d3ec" d="M29 25A12 12 0 0 1 15.500 8.500a12.500 12.500 0 1 0 13.500 16.500z" /><path fill="#f2794b" d="M29 7q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5z" /></>}
      {kind === "LET_GO" && <><path {...line} d="M20 26c-3 3 3 5 0 8s1 3 0 4" /><path fill="#8fa2d6" d="M20 3c6 0 10 4.500 10 10.500C30 19 25 23.500 21.500 25l1 2h-5l1-2C15 23.500 10 19 10 13.500 10 7.500 14 3 20 3z" /><path {...line} stroke="#e3e8f2" d="M15 12.500c.3-2.500 1.700-4.200 4-4.800" /></>}
      {kind === "EDITED" && <><path fill="#c9d3ec" d="M8.500 32 11 23.500 25.500 9l6 6L17 29.500z" /><path fill="#f2794b" d="m25.500 9 2.300-2.300a2.500 2.500 0 0 1 3.500 0l2.500 2.500a2.500 2.500 0 0 1 0 3.500L31.500 15z" /><path fill="#4a587e" d="m8.500 32 1.200-4.200 3 3z" /><path {...line} d="M20 34h13" /></>}
      {kind === "BELL" && <><path fill="#c9d3ec" d="M20 5.500c6 0 9.500 4.500 9.500 10.500 0 6.500 1.500 9 4 11.500h-27c2.500-2.500 4-5 4-11.500C10.500 10 14 5.500 20 5.500z" /><path fill="#f2794b" d="M15.500 30.500h9a4.500 4.500 0 0 1-9 0z" /><path {...line} d="M20 2.500v3M4 13c.3-2.500 1.300-4.700 2.800-6.500M36 13c-.3-2.500-1.300-4.700-2.800-6.500" /></>}
      {kind === "CALENDAR" && <><path fill="#c9d3ec" d="M6 13h28v19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" /><path fill="#8fa2d6" d="M8 7.500h24a2 2 0 0 1 2 2V15H6V9.500a2 2 0 0 1 2-2z" /><path {...line} stroke="#e3e8f2" d="M13 4.500v6M27 4.500v6" /><path fill="#f2794b" d="M20 18q0 6.500 6.500 6.500-6.500 0-6.500 6.500 0-6.500-6.500-6.500 6.500 0 6.500-6.500z" /></>}
      {kind === "PHONE" && <><rect x="10" y="3" width="20" height="34" rx="3.500" fill="#8fa2d6" /><path fill="#16213c" d="M12.500 7h15v25h-15z" /><path fill="#f2794b" d="M15 24.500a5 5 0 0 1 10 0z" /><path fill="#4a5fa3" d="M12.500 24.500c5-2 10-2 15 0V32h-15z" /></>}
      {kind === "DOOR" && <><path fill="#f2794b" d="M9 5h16v29H9z" /><path fill="#8fa2d6" d="m9 5 11 4.500v28L9 34z" /><circle cx="17" cy="22.500" r="1.400" fill="#16213c" /><path {...line} d="M4 34h5M25 34h11M28.500 19.500H36M33 16l3.500 3.500L33 23" /></>}
      {(kind === "START" || kind === "ACTIVE") && <>{horizon}<path fill="#f2794b" d="M20 9q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7z" /></>}
    </svg>
  );
}
