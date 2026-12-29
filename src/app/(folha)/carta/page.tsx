"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LetterWriter } from "@/components/letter-writer";
import { Back, Loading } from "@/components/ui";
import { preload, type Journey } from "@/lib/api";
import { begin } from "@/lib/page-turn";
import { useApi } from "@/lib/use-api";

export default function LetterPage() {
  const router = useRouter();
  const { data, error, reload } = useApi<Journey>("/journey");
  const [leaving, setLeaving] = useState(false);
  const unavailable = data && (!data.completedAt || data.letter.sealedAt || data.letter.open);
  useEffect(() => {
    if (unavailable) router.replace("/");
  }, [unavailable, router]);
  if (!data || unavailable || leaving) return <Loading error={error} retry={reload} />;
  return (
    <>
      <Back />
      <LetterWriter onDone={async () => { await preload("/journey"); begin("voltar"); setLeaving(true); router.replace("/"); }} />
    </>
  );
}
