"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Envelope, openingTime } from "@/components/envelope";
import { GoalTimeline } from "@/components/goal-timeline";
import { Mark } from "@/components/marks";
import { Page } from "@/components/scene";
import { Back, Button, Loading, Title } from "@/components/ui";
import type { GoalHistory, GoalStatus } from "@/lib/api";
import { LAST_YEAR, YEAR } from "@/lib/config";
import { longDate } from "@/lib/format";
import { turnPage } from "@/lib/page-turn";
import { useApi } from "@/lib/use-api";

type Letter = { body: string | null; sealedAt: string | null };
type Retrospective = { proudOf: string; leaveBehind: string; goals: GoalHistory[] };

const ENDING: Record<GoalStatus, string> = {
  ACTIVE: "Chegou com você até o fim do ano.",
  PAUSED: "Terminou o ano em pausa.",
  LET_GO: "Você deixou ir.",
  DONE: "Você conseguiu.",
};

export default function YearEnd() {
  const letter = useApi<Letter>("/letter");
  const year = useApi<Retrospective>("/retrospective");
  const [phase, setPhase] = useState<"sealed" | "opening" | "letter" | "year">("sealed");

  if (!letter.data || !year.data) {
    return (
      <Page>
        <Back />
        <Loading error={letter.error ?? year.error} retry={() => { void letter.reload(); void year.reload(); }} />
      </Page>
    );
  }
  const { body, sealedAt } = letter.data;
  const houses = year.data.goals.filter((g) => g.status !== "LET_GO").map((g) => g.status !== "PAUSED");

  if (body && sealedAt && phase !== "year") {
    if (phase === "letter") {
      return (
        <Page wide dawn={1} houses={houses}>
        <Back />
        <div key="carta">
        <motion.article className="grid gap-9" initial={{ y: 24, opacity: 0.2 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
          <Title>Sua carta</Title>
          <div className="sheet"><div className="folded px-7 py-10 sm:px-14 sm:py-14">
            <p className="text-base text-ink-soft">Escrita em {longDate(sealedAt)}</p>
            <p className="mt-4 text-xl leading-relaxed whitespace-pre-line wrap-anywhere">{body}</p>
          </div></div>
          <Button className="justify-self-start" onClick={() => turnPage("avancar", () => setPhase("year"))}>Rever o ano</Button>
        </motion.article>
        </div>
        </Page>
      );
    }
    return (
      <Page dawn={1} houses={houses}>
      <Back />
      <div className="grid justify-items-center gap-9 text-center">
        <div className="pt-36"><Envelope sealed={phase === "sealed"} text={body} /></div>
        {phase === "sealed" && (
          <div className="grid justify-items-center gap-5">
            <Title>Você escreveu isto em {longDate(sealedAt)}</Title>
            <Button onClick={() => { setPhase("opening"); setTimeout(() => setPhase("letter"), openingTime()); }}>Romper o lacre</Button>
          </div>
        )}
      </div>
      </Page>
    );
  }

  const { proudOf, leaveBehind, goals } = year.data;
  return (
    <Page wide dawn={1} houses={houses}>
    <Back />
    <div key="ano">
    <article className="grid gap-14">
      <Title>O que {YEAR} foi</Title>
      {(proudOf || leaveBehind) && (
        <section className="grid gap-5">
          {proudOf && <div><h2 className="text-haze">Em {LAST_YEAR}, você se orgulhava de</h2><p className="text-xl whitespace-pre-line wrap-anywhere">{proudOf}</p></div>}
          {leaveBehind && <div><h2 className="text-haze">E queria deixar para trás</h2><p className="text-xl whitespace-pre-line wrap-anywhere">{leaveBehind}</p></div>}
        </section>
      )}
      {goals.map((goal) => (
        <section key={goal.id} className="grid gap-5 border-t border-line pt-8">
          <h2 className="text-3xl leading-tight font-medium wrap-anywhere">{goal.what}</h2>
          <p className="wrap-anywhere"><span className="text-haze">Você quis isso porque</span> <em className="whitespace-pre-line">{goal.why}</em></p>
          <GoalTimeline goal={goal} />
          <p className="flex items-center gap-4 text-2xl"><Mark kind={goal.status} className="size-12 text-haze" />{ENDING[goal.status]}</p>
        </section>
      ))}
    </article>
    </div>
    </Page>
  );
}
