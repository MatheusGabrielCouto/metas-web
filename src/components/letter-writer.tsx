"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { api } from "@/lib/api";
import { LAST_YEAR, YEAR } from "@/lib/config";
import { clearDrafts, useDraft } from "@/lib/drafts";
import { useSubmit } from "@/lib/use-api";
import { Envelope, sealingTime } from "./envelope";
import { Button, ErrorText, Paper, Title } from "./ui";

type Phase = "writing" | "confirming" | "sealing" | "sealed";

export function LetterWriter({ onDone, onSealed, onSkip }: { onDone: () => void; onSealed?: () => void; onSkip?: () => Promise<void> }) {
  const [text, setText] = useDraft("carta", "");
  const [phase, setPhase] = useState<Phase>("writing");
  const { busy, error, submit } = useSubmit();

  const seal = () =>
    submit(async () => {
      await api("/letter/seal", "POST", { body: text });
      clearDrafts("carta"); // o texto segue na tela até a animação acabar
      onSealed?.();
      setPhase("sealing");
      setTimeout(() => setPhase("sealed"), sealingTime());
    });

  if (phase === "writing") {
    return (
      <form key="writing" className="grid gap-7" onSubmit={(e) => { e.preventDefault(); setPhase("confirming"); }}>
        <Title id="q">Escreva uma carta para você, em dezembro de {YEAR}</Title>
        <p className="text-haze">
          Conte como é a sua vida hoje, o que você espera, o que não quer esquecer. Seus amigos não veem.
        </p>
        <Paper aria-labelledby="q" rows={12} maxLength={20000} value={text} onChange={setText} placeholder={`31 de dezembro de ${LAST_YEAR}. Oi, eu.`} />
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button type="submit" disabled={!text.trim() || busy}>Fechar a carta</Button>
          {onSkip && <Button quiet disabled={busy} onClick={() => submit(onSkip)}>Escrever depois</Button>}
        </div>
      </form>
    );
  }

  const sealed = phase === "sealing" || phase === "sealed";
  return (
    <div key="envelope" className="grid justify-items-center gap-9 text-center">
      <div className="pt-52"><Envelope sealed={sealed} text={text} /></div>
      <div aria-live="polite" className="grid min-h-60 content-start justify-items-center gap-5">
        {phase === "confirming" && (
          <>
            <Title>Lacrar esta carta?</Title>
            <p>
              Depois de lacrada, ela não pode ser lida, editada nem apagada pelo app até{" "}
              <strong className="font-semibold">31 de dezembro de {YEAR}</strong>. Nem por você.
            </p>
            <ErrorText>{error}</ErrorText>
            <Button disabled={busy} onClick={seal}>Lacrar até {YEAR}</Button>
            <Button quiet disabled={busy} onClick={() => setPhase("writing")}>Voltar para a carta</Button>
          </>
        )}
        {phase === "sealed" && (
          <motion.div className="grid justify-items-center gap-5" initial={{ y: 14, opacity: 0.3 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, ease: "easeOut" }}>
            <Title>Está guardada</Title>
            <p>Ela espera por você em 31 de dezembro de {YEAR}.</p>
            <Button onClick={onDone}>Continuar</Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
