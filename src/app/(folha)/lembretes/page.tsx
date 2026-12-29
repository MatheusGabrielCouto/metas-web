"use client";

import { useState } from "react";
import { Mark } from "@/components/marks";
import { disablePush, Reminders } from "@/components/reminders";
import { Back, Button, ErrorText, Loading, Title } from "@/components/ui";
import { api } from "@/lib/api";
import { YEAR } from "@/lib/config";
import { clearDrafts } from "@/lib/drafts";
import { monthName } from "@/lib/format";
import { turnPage } from "@/lib/page-turn";
import { useApi, useSubmit } from "@/lib/use-api";

export default function RemindersPage() {
  const { data, error, reload } = useApi<{ name: string; email: string }>("/me");
  const [leaving, setLeaving] = useState(false);
  if (!data) return <Loading error={error} retry={reload} />;
  if (leaving) return <Leave onCancel={() => turnPage("voltar", () => setLeaving(false))} />;
  return (
    <div key="conta">
      <Back />
      <div className="grid gap-12">
        <div className="grid gap-7">
          <Title>Lembretes e conta</Title>
          <NextMeeting />
        </div>

        <section>
          <h2 className="mb-4 text-2xl font-medium tracking-[-0.015em]">Como lembrar você?</h2>
          <Reminders />
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-medium tracking-[-0.015em]">Sua conta</h2>
          <div className="rounded-md bg-dusk shadow-[0_0.75rem_1.25rem_-0.75rem_rgb(3_8_25/0.8)]">
            <div className="flex items-center gap-4 p-4">
              <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-mist text-2xl font-semibold text-ink">{(data.name || data.email).charAt(0).toUpperCase()}</span>
              <div className="min-w-0">
                <p className="text-xl font-medium wrap-anywhere">{data.name}</p>
                <p className="text-base text-haze wrap-anywhere">{data.email}</p>
              </div>
            </div>
            <p className="mx-4 border-t border-line py-4 text-base leading-snug text-haze">
              Seus amigos não veem o que você escreve. Quem mantém o app tem acesso técnico ao banco de dados e se compromete a não ler.
            </p>
            <button type="button" onClick={() => turnPage("avancar", () => setLeaving(true))} className="group flex w-full items-center gap-4 rounded-b-md border-t border-line p-4 text-left transition-colors duration-200 hover:bg-[#22346a]">
              <Mark kind="DOOR" className="size-12 text-haze transition-transform duration-300 ease-out group-hover:-translate-y-0.5" />
              <span className="text-xl font-medium">Sair da conta</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

/** Os encontros são no dia 1º, às 19h de Brasília (22h UTC), de fevereiro a dezembro. */
function NextMeeting() {
  const [month] = useState(() => {
    const now = Date.now();
    for (let m = 1; m < 12; m++) if (now < Date.UTC(YEAR, m, 1, 22)) return m;
    return null;
  });
  const name = monthName(`${YEAR}-${String((month ?? 11) + 1).padStart(2, "0")}`);
  return (
    <section className="sheet flex items-center gap-5 p-6">
      <div aria-hidden="true" className="w-20 shrink-0 -rotate-3 overflow-hidden rounded-[4px] bg-[#f7f9fd] text-center shadow-[0_0.5rem_1rem_-0.25rem_rgb(22_33_60/0.45)]">
        <p className="bg-ember text-base leading-7 font-semibold text-deep">{name.slice(0, 3)}</p>
        <p className="py-2.5 text-5xl leading-none font-semibold">{month ? 1 : 31}</p>
      </div>
      <div>
        <h2 className="text-base text-ink-soft">{month ? "Próximo encontro" : "O fim do ano"}</h2>
        <p className="text-2xl leading-tight font-medium text-balance">{month ? `1º de ${name}, às 19h` : "31 de dezembro"}</p>
        <p className="mt-1.5 text-base leading-snug text-ink-soft">{month ? "Você conta como está cada meta. Leva uns dois minutos." : "É quando sua carta e o seu ano se abrem."}</p>
      </div>
    </section>
  );
}

function Leave({ onCancel }: { onCancel: () => void }) {
  const { busy, error, submit } = useSubmit();
  const leave = () =>
    submit(async () => {
      await disablePush();
      await api("/auth/logout", "POST");
      clearDrafts();
      window.location.replace("/entrar");
    });
  return (
    <div key="sair" className="grid gap-6">
      <Mark kind="DOOR" className="size-20 text-haze" />
      <Title>Sair da conta</Title>
      <p>Suas metas e sua carta continuam guardadas para quando você voltar.</p>
      <p className="text-haze">Neste aparelho, os avisos são desligados e os textos que você começou e não salvou são apagados.</p>
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button disabled={busy} onClick={leave}>Sair</Button>
        <Button quiet disabled={busy} onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}
