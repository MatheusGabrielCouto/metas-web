"use client";

import { useState } from "react";
import { Mark, type MarkKind } from "@/components/marks";
import { Back, BackLink, Button, ButtonLink, Choice, ErrorText, Loading, Paper, StepBack, Title } from "@/components/ui";
import { api, type CheckIn, type CheckInState, type Goal } from "@/lib/api";
import { clearDrafts, useDraft } from "@/lib/drafts";
import { CHECKIN, monthName } from "@/lib/format";
import { turnPage } from "@/lib/page-turn";
import { useApi, useSubmit } from "@/lib/use-api";

type Data = { month: string; open: boolean; goals: (Goal & { current: CheckIn | null; previous: CheckIn | null })[] };
type Answers = Record<string, { state: CheckInState | null; phrase: string }>;

export default function CheckInPage() {
  const { data, error, reload } = useApi<Data>("/checkin");
  if (!data) return <Loading error={error} retry={reload} />;
  if (!data.open || !data.goals.length) {
    return (
      <>
        <Back />
        <div className="grid gap-4">
          <Title>{data.open ? "Nenhuma meta em curso" : "Ainda não é hora"}</Title>
          <p>{data.open ? "Quando você retomar ou escolher uma meta, ela aparece aqui." : "Os encontros acontecem todo mês, de fevereiro a dezembro de 2027."}</p>
        </div>
      </>
    );
  }
  return <Meeting data={data} />;
}

function Meeting({ data }: { data: Data }) {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const key = `encontro-${data.month}`;
  const [answers, setAnswers] = useDraft<Answers>(key, {});
  const { busy, error, submit } = useSubmit();
  const month = monthName(data.month);

  if (done) {
    return (
      <div key="fim" className="grid justify-items-start gap-5 pt-[14dvh]">
        <Title>{month === "dezembro" ? "Até o dia 31" : "Até o mês que vem"}</Title>
        <p className="text-xl">O que você contou de {month} está guardado.</p>
        <ButtonLink href="/">Ver meu ano</ButtonLink>
      </div>
    );
  }

  const answerOf = (g: Data["goals"][number]) =>
    answers[g.id] ?? { state: g.current?.state ?? null, phrase: g.current?.phrase ?? "" };
  const goal = data.goals[index];
  const answer = answerOf(goal);
  const last = index === data.goals.length - 1;
  const set = (change: Partial<typeof answer>) => setAnswers({ ...answers, [goal.id]: { ...answer, ...change } });

  const next = () => {
    if (!last) return turnPage("avancar", () => setIndex(index + 1));
    void submit(async () => {
      const entries = data.goals.map((g) => ({ goalId: g.id, ...answerOf(g) }));
      await api("/checkin", "PUT", { entries });
      clearDrafts(key);
      turnPage("avancar", () => setDone(true));
    });
  };

  return (
    <>
      <nav className="mb-6 flex items-center justify-between text-base text-haze">
        {index ? <StepBack label="Voltar para a meta anterior" onClick={() => turnPage("voltar", () => setIndex(index - 1))} /> : <BackLink />}
        <span>Meta {index + 1} de {data.goals.length}</span>
      </nav>
      <div key={goal.id}>
      <form className="grid gap-8" onSubmit={(e) => { e.preventDefault(); next(); }}>
        <Title><span className="wrap-anywhere">{goal.what}</span></Title>
        <div className="sheet p-6">
          <p className="text-base text-ink-soft">Você quis isso porque</p>
          <p className="text-xl whitespace-pre-line wrap-anywhere">{goal.why}</p>
        </div>
        {goal.previous?.phrase && <p className="text-haze wrap-anywhere">Em {monthName(goal.previous.month)}: <em>{goal.previous.phrase}</em></p>}
        <Choice legend={`Como ela está em ${month}?`} name="state" options={CHECKIN} mark={(state) => <Mark kind={state as MarkKind} className="size-12" />} value={answer.state} onChange={(state) => set({ state: state as CheckInState })} />
        <label className="grid gap-2">
          <span className="text-haze">Uma frase sobre este mês, se quiser</span>
          <Paper rows={3} maxLength={1000} value={answer.phrase} onChange={(phrase) => set({ phrase })} />
        </label>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" className="justify-self-start" disabled={!answer.state || busy}>{last ? "Guardar encontro" : "Próxima meta"}</Button>
      </form>
      </div>
    </>
  );
}
