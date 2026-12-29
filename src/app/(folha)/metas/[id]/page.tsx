"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { GoalForm } from "@/components/goal-form";
import { Mark, type MarkKind } from "@/components/marks";
import { GoalTimeline } from "@/components/goal-timeline";
import { Back, Button, ErrorText, Loading, Paper, Title } from "@/components/ui";
import { api, type GoalFields, type GoalHistory, type GoalStatus } from "@/lib/api";
import { AREAS, STATUS } from "@/lib/format";
import { turnPage } from "@/lib/page-turn";
import { useApi, useSubmit } from "@/lib/use-api";

type Action = { icon: MarkKind; label: string; hint: string; title: string; text: string; confirm: string };

const ACTIONS: Record<GoalStatus, Action> = {
  DONE: {
    icon: "DONE", label: "Concluir", hint: "Você chegou lá.",
    title: "Concluir esta meta", text: "Que bom. Ela fica marcada como concluída no seu ano.", confirm: "Concluir meta",
  },
  PAUSED: {
    icon: "PAUSED", label: "Pausar", hint: "Agora não dá, mas você ainda quer.",
    title: "Pausar esta meta", text: "Ela sai dos encontros mensais e espera até você retomar.", confirm: "Pausar meta",
  },
  LET_GO: {
    icon: "LET_GO", label: "Deixar ir", hint: "Ela não faz mais sentido para você.",
    title: "Deixar esta meta ir", text: "Ela sai das suas metas e abre espaço para outra. O que você viveu com ela continua na história do ano.", confirm: "Deixar ir",
  },
  ACTIVE: {
    icon: "WALKING", label: "Retomar", hint: "Ela volta para os encontros mensais.",
    title: "Retomar esta meta", text: "Ela volta para os encontros mensais.", confirm: "Retomar meta",
  },
};

/** O que dá para fazer a partir de cada situação, da mais provável à mais rara. */
const OPTIONS: Record<GoalStatus, GoalStatus[]> = {
  ACTIVE: ["DONE", "PAUSED", "LET_GO"],
  PAUSED: ["ACTIVE", "DONE", "LET_GO"],
  DONE: ["ACTIVE"],
  LET_GO: ["ACTIVE"],
};

export default function GoalPage() {
  const { id } = useParams<{ id: string }>();
  const { data: goal, error, reload } = useApi<GoalHistory>(`/goals/${id}`);
  const [editing, setEditing] = useState<GoalFields | null>(null);
  const [target, setTarget] = useState<GoalStatus | null>(null);
  const [note, setNote] = useState("");
  const action = useSubmit();
  const close = () => turnPage("voltar", () => { setTarget(null); setNote(""); });

  if (!goal) return <><Back /><Loading error={error} retry={reload} /></>;

  if (editing) {
    return (
      <div key="editar">
      <div className="grid gap-7">
        <Title>Editar a meta</Title>
        <GoalForm value={editing} onChange={setEditing} onCancel={() => turnPage("voltar", () => setEditing(null))} onSave={async () => { await api(`/goals/${id}`, "PUT", editing); await reload(); turnPage("voltar", () => setEditing(null)); }} />
      </div>
      </div>
    );
  }

  if (target) {
    return (
      <div key="situacao">
      <form className="grid gap-6" onSubmit={(e) => {
        e.preventDefault();
        void action.submit(async () => { await api(`/goals/${id}/status`, "POST", { status: target, note }); await reload(); close(); });
      }}>
        <Mark kind={ACTIONS[target].icon} className="size-20 text-haze" />
        <Title>{ACTIONS[target].title}</Title>
        <p className="text-xl italic wrap-anywhere">{goal.what}</p>
        <p>{ACTIONS[target].text}</p>
        <label className="grid gap-2 text-haze">
          Quer deixar uma frase sobre isso? É opcional
          <Paper rows={3} maxLength={1000} value={note} onChange={setNote} />
        </label>
        <ErrorText>{action.error}</ErrorText>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button type="submit" disabled={action.busy}>{ACTIONS[target].confirm}</Button>
          <Button quiet disabled={action.busy} onClick={close}>Cancelar</Button>
        </div>
      </form>
      </div>
    );
  }

  const editable = goal.status === "ACTIVE" || goal.status === "PAUSED";
  return (
    <div key="meta">
      <Back />
      <div className="grid gap-8">
        <header className="grid gap-2">
          <Title><span className="wrap-anywhere">{goal.what}</span></Title>
          <p className="flex items-center gap-3 text-haze"><Mark kind={goal.status} />{[STATUS[goal.status], goal.area && AREAS[goal.area]].filter(Boolean).join(", ")}</p>
        </header>
        <section className="sheet p-7">
          <h2 className="text-base text-ink-soft">Por que isso importa</h2>
          <p className="mt-1 text-2xl leading-snug whitespace-pre-line wrap-anywhere">{goal.why}</p>
        </section>
        <section>
          <h2 className="text-base text-haze">O primeiro passo</h2>
          <p className="whitespace-pre-line wrap-anywhere">{goal.firstStep}</p>
        </section>
        {editable && (
          <Button quiet className="gap-2.5 justify-self-start" onClick={() => turnPage("avancar", () => setEditing({ what: goal.what, why: goal.why, firstStep: goal.firstStep, area: goal.area }))}>
            <Mark kind="EDITED" className="size-7 text-haze" />
            Editar meta
          </Button>
        )}
        <GoalTimeline goal={goal} />
        <section>
          <h2 className="text-2xl font-medium tracking-[-0.015em]">
            {goal.status === "ACTIVE" ? "Mudou alguma coisa?" : goal.status === "PAUSED" ? "Esta meta está em pausa" : "Quer voltar a ela?"}
          </h2>
          <ul className="mt-4 grid gap-3">
            {OPTIONS[goal.status].map((status) => (
              <li key={status}>
                <button
                  type="button"
                  onClick={() => turnPage("avancar", () => setTarget(status))}
                  className="group flex w-full items-center gap-4 rounded-md bg-dusk p-4 text-left shadow-[0_0.75rem_1.25rem_-0.75rem_rgb(3_8_25/0.8)] transition duration-200 hover:bg-[#22346a] active:translate-y-0.5"
                >
                  <Mark kind={ACTIONS[status].icon} className="size-12 text-haze transition-transform duration-300 ease-out group-hover:-translate-y-1" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xl font-medium">{ACTIONS[status].label}</span>
                    <span className="block text-base leading-snug text-haze">{ACTIONS[status].hint}</span>
                  </span>
                  <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-haze transition-transform duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
