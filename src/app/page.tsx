"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Envelope } from "@/components/envelope";
import { Mark } from "@/components/marks";
import { PageLink } from "@/components/page-turner";
import { Scene } from "@/components/scene";
import { ButtonLink, Loading } from "@/components/ui";
import { preload, type Journey } from "@/lib/api";
import { MAX_GOALS, YEAR } from "@/lib/config";
import { longDate, monthName, STATUS } from "@/lib/format";
import { useApi } from "@/lib/use-api";

export default function MyYear() {
  const router = useRouter();
  const { data, error, reload } = useApi<Journey>("/journey");
  const starting = data && !data.completedAt;
  useEffect(() => {
    if (starting) router.replace("/ritual");
  }, [starting, router]);

  const goals = data?.goals ?? [];
  const current = goals.filter((g) => g.status !== "LET_GO");
  const released = goals.filter((g) => g.status === "LET_GO");
  return (
    <main className="min-h-dvh bg-night">
      {/* O sol sobe conforme os meses passam; cada meta é uma casa. */}
      <Scene
        className="h-[24rem] bg-deep lg:h-[27rem]"
        rise={190}
        dawn={data ? sunHeight(data.checkIn.month) : 0.1}
        houses={starting ? [] : current.map((g) => g.status !== "PAUSED")}
      >
        <div className={`${COLUMN} relative h-full`}>
          <h1 className="absolute bottom-[11.6rem] left-5 text-[6rem] leading-[0.8] font-semibold tracking-[-0.04em] text-mist [text-shadow:0_6px_14px_rgb(4_9_28/0.6)] lg:bottom-[12.2rem]">{YEAR}</h1>
        </div>
      </Scene>
      <div className={`${COLUMN} pb-[max(4rem,env(safe-area-inset-bottom))]`}>
        {!data || starting ? <Loading error={error} retry={reload} /> : (
          <div className="grid gap-x-20 gap-y-12 pt-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
            <div className="grid content-start gap-10">
              <Invitation journey={data} />
              <section>
                <h2 className="sr-only">Suas metas</h2>
                <ul className="divide-y divide-line">
                  {current.map((g) => (
                    <li key={g.id}>
                      <PageLink href={`/metas/${g.id}`} onPointerEnter={() => void preload(`/goals/${g.id}`)} className="group flex gap-5 py-6">
                        <Mark kind={g.status !== "ACTIVE" ? g.status : (g.lastCheckIn?.state ?? "START")} className="mt-0.5 size-10 text-haze" />
                        <span className="min-w-0">
                          <span className="block text-[1.75rem] leading-[1.15] font-medium tracking-[-0.015em] wrap-anywhere underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors duration-200 group-hover:decoration-ember">{g.what}</span>
                          <span className="mt-2 block text-haze wrap-anywhere">
                            {g.status !== "ACTIVE"
                              ? STATUS[g.status]
                              : g.lastCheckIn?.phrase
                                ? <>Em {monthName(g.lastCheckIn.month)}: <em>{g.lastCheckIn.phrase}</em></>
                                : <>Primeiro passo: {g.firstStep}</>}
                          </span>
                        </span>
                      </PageLink>
                    </li>
                  ))}
                </ul>
                {current.length < MAX_GOALS && !data.letter.open && <ButtonLink quiet href="/metas/nova" className="mt-3">Escolher mais uma meta</ButtonLink>}
                <Finished journey={data} />
              </section>
            </div>
            <aside className="grid content-start gap-10">
              <LetterStatus letter={data.letter} />
              {released.length > 0 && (
                <section>
                  <h2 className="text-haze">Você deixou ir</h2>
                  <ul>
                    {released.map((g) => (
                      <li key={g.id}><ButtonLink quiet href={`/metas/${g.id}`} className="wrap-anywhere">{g.what}</ButtonLink></li>
                    ))}
                  </ul>
                </section>
              )}
              <ButtonLink quiet href="/lembretes" className="justify-self-start text-base text-haze">Lembretes e conta</ButtonLink>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

const COLUMN = "mx-auto w-full max-w-[68rem] px-6";

/** Antes de 2027 o sol só desponta; em dezembro está no alto. */
function sunHeight(month: string) {
  const [year, m] = month.split("-").map(Number);
  return year < YEAR ? 0.42 : 0.42 + (m / 12) * 0.58;
}

function Invitation({ journey: { letter, checkIn } }: { journey: Journey }) {
  const yearEnd = letter.open;
  if (!yearEnd && !(checkIn.open && checkIn.pending)) return null;
  return (
    <section className="sheet grid justify-items-start gap-4 p-7">
      <h2 className="text-[1.75rem] leading-[1.1] font-medium tracking-[-0.015em] text-balance">
        {yearEnd ? "O ano chegou ao fim" : `Como foi chegar em ${monthName(checkIn.month)}?`}
      </h2>
      <p>
        {!yearEnd
          ? "Conte como está cada meta. Leva uns dois minutos."
          : letter.sealedAt ? "Sua carta já pode ser aberta." : "Sua retrospectiva está pronta."}
      </p>
      <ButtonLink href={yearEnd ? "/virada" : "/encontro"}>
        {!yearEnd ? "Começar o encontro" : letter.sealedAt ? "Abrir minha carta" : "Rever meu ano"}
      </ButtonLink>
    </section>
  );
}

function Finished({ journey: { goals, letter, checkIn } }: { journey: Journey }) {
  const answered = goals.some((g) => g.lastCheckIn?.month === checkIn.month);
  if (!checkIn.open || checkIn.pending || letter.open || !answered) return null;
  return (
    <p className="mt-4 text-haze">
      O encontro de {monthName(checkIn.month)} está feito. <PageLink className="underline underline-offset-4" href="/encontro">Rever respostas</PageLink>
    </p>
  );
}

function LetterStatus({ letter }: { letter: Journey["letter"] }) {
  if (letter.open) return null;
  if (!letter.sealedAt) {
    return (
      <section className="sheet grid justify-items-start gap-2 p-7">
        <p>Sua carta ainda não foi escrita.</p>
        <PageLink href="/carta" className="inline-flex min-h-11 items-center underline decoration-ember-deep decoration-2 underline-offset-[6px]">Escrever agora</PageLink>
      </section>
    );
  }
  return (
    <section className="grid gap-5">
      <div className="-rotate-2"><Envelope sealed /></div>
      <p className="text-haze">Lacrada em {longDate(letter.sealedAt)}. Abre em {longDate(letter.opensAt)}.</p>
    </section>
  );
}
