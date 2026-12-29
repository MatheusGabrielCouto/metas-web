"use client";

import { useRouter } from "next/navigation";
import { EMPTY_GOAL, GoalForm } from "@/components/goal-form";
import { Back, Loading, Title } from "@/components/ui";
import { api, preload, type Journey } from "@/lib/api";
import { clearDrafts, useDraft } from "@/lib/drafts";
import { begin } from "@/lib/page-turn";
import { useApi } from "@/lib/use-api";

export default function NewGoalPage() {
  const { data, error, reload } = useApi<Journey>("/journey");
  return data ? <NewGoal /> : <Loading error={error} retry={reload} />;
}

function NewGoal() {
  const router = useRouter();
  const [goal, setGoal] = useDraft("nova-meta", EMPTY_GOAL);
  const leave = async () => { clearDrafts("nova-meta"); await preload("/journey"); begin("voltar"); router.push("/"); };
  return (
    <>
      <Back />
      <div className="grid gap-7">
        <Title>Mais uma meta</Title>
        <GoalForm value={goal} onChange={setGoal} onCancel={leave} onSave={async () => { await api("/goals", "POST", goal); await leave(); }} />
      </div>
    </>
  );
}
