"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ComponentProps } from "react";
import { begin, finish, loadBook, type Direction } from "@/lib/page-turn";

/** Vira a página quando a rota pedida chega à tela. */
export function PageTurner() {
  const path = usePathname();
  useEffect(() => {
    void finish();
  }, [path]);
  useEffect(() => {
    void loadBook().catch(() => {});
  }, []);
  return null;
}

/** Link que vira a página: para "Meu ano" ela volta, para o resto avança. */
export function PageLink({ direction, ...props }: ComponentProps<typeof Link> & { direction?: Direction }) {
  return <Link {...props} onNavigate={() => begin(direction ?? (props.href === "/" ? "voltar" : "avancar"))} />;
}
