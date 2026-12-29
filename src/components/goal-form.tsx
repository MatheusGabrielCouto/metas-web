"use client";

import type { GoalFields } from "@/lib/api";
import { AREAS } from "@/lib/format";
import { useSubmit } from "@/lib/use-api";
import { Button, Choice, ErrorText, Paper } from "./ui";

type Props = {
  value: GoalFields;
  onChange: (value: GoalFields) => void;
  onSave: () => Promise<void>;
  onCancel: () => void;
};

export const EMPTY_GOAL: GoalFields = { what: "", why: "", firstStep: "", area: null };

export function GoalForm({ value, onChange, onSave, onCancel }: Props) {
  const { busy, error, submit } = useSubmit();
  const ready = value.what.trim() && value.why.trim() && value.firstStep.trim();
  const field = (key: "what" | "why" | "firstStep", label: string, max: number, rows: number) => (
    <label className="grid gap-2">
      {label}
      <Paper rows={rows} maxLength={max} value={value[key]} onChange={(text) => onChange({ ...value, [key]: text })} />
    </label>
  );
  return (
    <form className="grid gap-7" onSubmit={(e) => { e.preventDefault(); void submit(onSave); }}>
      {field("what", "O que você quer", 200, 2)}
      {field("why", "Por que isso importa", 1000, 4)}
      {field("firstStep", "O primeiro passo", 500, 2)}
      <Choice legend="Área da vida (opcional)" name="area" options={AREAS} value={value.area} onChange={(area) => onChange({ ...value, area })} />
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" disabled={!ready || busy}>Guardar meta</Button>
        <Button quiet onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  );
}
