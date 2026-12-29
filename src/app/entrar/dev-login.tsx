"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { api } from "@/lib/api";

/** Só aparece em desenvolvimento; a rota não existe na API de produção. */
export function DevLogin() {
  const router = useRouter();
  const enter = async () => {
    await api("/dev/login", "POST", { name: "teste" });
    router.push("/");
  };
  return <Button quiet onClick={enter}>Entrar com conta de teste</Button>;
}
