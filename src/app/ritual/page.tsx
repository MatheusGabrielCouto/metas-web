"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { PRESS_S } from "@/components/envelope";
import { EMPTY_GOAL } from "@/components/goal-form";
import { LetterWriter } from "@/components/letter-writer";
import { Page } from "@/components/scene";
import { Reminders } from "@/components/reminders";
import { Button, ButtonLink, Choice, ErrorText, Loading, Paper, StepBack, Title } from "@/components/ui";
import { api, type GoalFields, type Journey } from "@/lib/api";
import { LAST_YEAR, MAX_GOALS, YEAR } from "@/lib/config";
import { clearDrafts, useDraft } from "@/lib/drafts";
import { AREAS } from "@/lib/format";
import { turnPage, type Direction } from "@/lib/page-turn";
import { useApi, useSubmit } from "@/lib/use-api";

type Step = "inicio" | "proudOf" | "leaveBehind" | "what" | "why" | "firstStep" | "metas" | "carta";
const PARTS = [`Olhar para ${LAST_YEAR}`, "Metas", "Carta"];
const PART: Record<Step, number> = {
  inicio: -1, proudOf: 0, leaveBehind: 0, what: 1, why: 1, firstStep: 1, metas: 1, carta: 2,
};

const QUESTIONS = {
  proudOf: { title: `Do que você se orgulha em ${LAST_YEAR}?`, hint: "Pode ser algo que mais ninguém percebeu.", max: 5000, rows: 7 },
  leaveBehind: { title: "O que você quer deixar para trás?", hint: "Um hábito, uma mágoa, uma cobrança que não serve mais.", max: 5000, rows: 7 },
  what: { title: `O que você quer em ${YEAR}?`, hint: "Uma meta de cada vez, com as suas palavras.", max: 200, rows: 3 },
  why: { title: "Por que isso importa para você?", hint: "É isto que vamos te mostrar quando a vontade diminuir.", max: 1000, rows: 6 },
  firstStep: { title: "Qual é o primeiro passo?", hint: "Pequeno o bastante para caber na primeira semana de janeiro.", max: 500, rows: 3 },
} as const;

export default function RitualPage() {
  const router = useRouter();
  const { data, error, reload } = useApi<Journey>("/journey");
  const [finished, setFinished] = useState(false);
  const already = Boolean(data?.completedAt) && !finished;
  useEffect(() => {
    if (already) router.replace("/");
  }, [already, router]);

  if (!data || already) return <Page dawn={0}><Loading error={error} retry={reload} /></Page>;
  if (finished) {
    return (
      <Page dawn={1} houses={data.goals.map(() => true)}>
      <div key="pronto" className="grid gap-7">
        <Title>Pronto. Agora é viver {YEAR}</Title>
        <p>Em 1º de fevereiro a gente se encontra para ver como as metas estão. Como você quer ser lembrado?</p>
        <Reminders />
        <ButtonLink href="/" className="justify-self-start">Ver meu ano</ButtonLink>
      </div>
      </Page>
    );
  }
  return <Ritual journey={data} reload={reload} onFinish={() => { clearDrafts(); turnPage("avancar", () => setFinished(true)); }} />;
}

const DAWN: Record<Step, number> = {
  inicio: 0, proudOf: 0.08, leaveBehind: 0.16, what: 0.26, why: 0.32, firstStep: 0.38, metas: 0.44, carta: 0.6,
};

type Draft = GoalFields & { id?: string };

function Ritual({ journey, reload, onFinish }: { journey: Journey; reload: () => Promise<void>; onFinish: () => void }) {
  const [step, setStep] = useDraft<Step>("passo", "inicio");
  const go = (to: Step, direction: Direction = "avancar") => turnPage(direction, () => setStep(to));
  const [reflection, setReflection] = useDraft("reflexao", { proudOf: journey.proudOf, leaveBehind: journey.leaveBehind });
  const [goal, setGoal] = useDraft<Draft>("meta", EMPTY_GOAL);
  const { busy, error, submit } = useSubmit();
  const [sealed, setSealed] = useState(false);
  const full = journey.goals.length >= MAX_GOALS;

  const next = (event: FormEvent) => {
    event.preventDefault();
    void submit(async () => {
      if (step === "proudOf" || step === "leaveBehind") {
        // Só o campo desta tela, para não apagar o que veio de outro aparelho.
        await api("/journey", "PATCH", { [step]: reflection[step] });
        go(step === "proudOf" ? "leaveBehind" : journey.goals.length ? "metas" : "what");
      } else if (step === "what") go("why");
      else if (step === "why") go("firstStep");
      else {
        const { id, what, why, firstStep, area } = goal;
        await api(id ? `/goals/${id}` : "/goals", id ? "PUT" : "POST", { what, why, firstStep, area });
        await reload();
        setGoal(EMPTY_GOAL);
        go("metas");
      }
    });
  };

  const back = () => {
    const previous: Record<Step, Step> = {
      inicio: "inicio", proudOf: "inicio", leaveBehind: "proudOf",
      what: journey.goals.length ? "metas" : "leaveBehind",
      why: "what", firstStep: "why", metas: "leaveBehind", carta: "metas",
    };
    go(previous[step], "voltar");
  };

  const houses = journey.goals.map(() => true);

  if (step === "inicio") {
    return (
      <Page dawn={0} className="h-64 sm:h-72 lg:h-84" houses={houses}>
      <div key="inicio" className="grid justify-items-start gap-6 pt-[8dvh]">
        <Title>Antes de o ano virar, pare um pouco</Title>
        <p className="text-xl leading-normal">
          São três partes: olhar para {LAST_YEAR}, escolher até cinco metas e escrever uma carta que só abre no fim de {YEAR}.
        </p>
        <p className="text-haze">Reserve uns 15 minutos. Se precisar sair, o que você escreveu fica guardado neste aparelho.</p>
        <Button onClick={() => go("proudOf")}>Começar</Button>
      </div>
      </Page>
    );
  }

  return (
    <Page dawn={sealed ? 1 : DAWN[step]} delay={sealed ? PRESS_S : 0} houses={houses}>
      <nav aria-label="Partes do ritual" className="mb-8 flex min-h-11 flex-wrap items-center gap-x-5 text-base text-haze">
        {!sealed && <StepBack label="Voltar uma pergunta" onClick={back} />}
        <ol className="ml-auto flex gap-4">
          {PARTS.map((part, i) => (
            <li key={part} aria-current={i === PART[step] ? "step" : undefined} className={i === PART[step] ? "text-mist underline decoration-ember decoration-2 underline-offset-[6px]" : ""}>
              {part}
            </li>
          ))}
        </ol>
      </nav>

      <div key={step}>
      {step === "carta" && (
        <LetterWriter onDone={onFinish} onSealed={() => setSealed(true)} onSkip={async () => { await api("/journey/complete", "POST"); onFinish(); }} />
      )}

      {step === "metas" && (
        <div className="grid gap-7">
          <Title>{journey.goals.length ? `Suas metas para ${YEAR}` : "Nenhuma meta ainda"}</Title>
          <ul className="divide-y divide-line border-y border-line">
            {journey.goals.map((g) => (
              <li key={g.id} className="py-4">
                <p className="text-xl wrap-anywhere">{g.what}</p>
                <div className="flex gap-6 text-base">
                  <Button quiet disabled={busy} aria-label={`Editar: ${g.what}`} onClick={() => { setGoal({ id: g.id, what: g.what, why: g.why, firstStep: g.firstStep, area: g.area }); go("what"); }}>Editar</Button>
                  <Button quiet disabled={busy} aria-label={`Tirar: ${g.what}`} onClick={() => submit(async () => { await api(`/goals/${g.id}`, "DELETE"); await reload(); })}>Tirar</Button>
                </div>
              </li>
            ))}
          </ul>
          {full && <p className="text-haze">Cinco metas são o limite. Para incluir outra, tire uma da lista.</p>}
          <ErrorText>{error}</ErrorText>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {journey.goals.length > 0 && <Button disabled={busy} onClick={() => go("carta")}>Seguir para a carta</Button>}
            {!full && <Button quiet disabled={busy} onClick={() => { setGoal(EMPTY_GOAL); go("what"); }}>{journey.goals.length ? "Escolher mais uma" : "Escolher uma meta"}</Button>}
          </div>
        </div>
      )}

      {step !== "carta" && step !== "metas" && (
        <form className="grid gap-6" onSubmit={next}>
          <Title id="q">{QUESTIONS[step].title}</Title>
          <p id="hint" className="text-haze">{QUESTIONS[step].hint}</p>
          {(step === "why" || step === "firstStep") && <p className="text-xl italic wrap-anywhere">{goal.what}</p>}
          <Paper
            aria-labelledby="q"
            aria-describedby="hint"
            rows={QUESTIONS[step].rows}
            maxLength={QUESTIONS[step].max}
            value={step === "proudOf" || step === "leaveBehind" ? reflection[step] : goal[step]}
            onChange={(text) =>
              step === "proudOf" || step === "leaveBehind"
                ? setReflection({ ...reflection, [step]: text })
                : setGoal({ ...goal, [step]: text })
            }
          />
          {step === "firstStep" && (
            <Choice legend="Área da vida (opcional)" name="area" options={AREAS} value={goal.area} onChange={(area) => setGoal({ ...goal, area })} />
          )}
          <ErrorText>{error}</ErrorText>
          <Button type="submit" className="justify-self-start" disabled={busy || !(step === "proudOf" || step === "leaveBehind" ? reflection[step] : goal[step]).trim()}>
            {step === "firstStep" ? "Guardar meta" : "Continuar"}
          </Button>
        </form>
      )}
      </div>
    </Page>
  );
}
