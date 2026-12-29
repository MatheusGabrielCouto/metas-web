"use client";

import Script from "next/script";
import { useRef, useState } from "react";

type GoogleId = {
  initialize(options: { client_id: string; ux_mode: "redirect"; login_uri: string }): void;
  renderButton(host: HTMLElement, options: Record<string, string | number>): void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

/**
 * Botão oficial do Google, só com o Client ID. Redireciona a página em vez de
 * abrir uma janela, porque a janela falha no iPhone com o app instalado.
 */
export function GoogleButton({ clientId }: { clientId: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  const draw = () => {
    const google = window.google?.accounts.id;
    if (!google || !host.current) return setState("failed");
    google.initialize({
      client_id: clientId,
      ux_mode: "redirect",
      login_uri: `${window.location.origin}/api/auth/google/callback`,
    });
    host.current.replaceChildren();
    google.renderButton(host.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      logo_alignment: "left",
      width: 280,
      locale: "pt-BR",
    });
    setState("ready");
  };

  return (
    <div className="relative min-h-11 w-[280px]">
      <Script src="https://accounts.google.com/gsi/client" onReady={draw} onError={() => setState("failed")} />
      {/* O quadro do Google é claro; sem isto ele ganha um fundo branco no tema escuro. */}
      <div ref={host} className="[color-scheme:light]" />
      {state === "loading" && (
        <p role="status" className="absolute inset-0 grid place-items-center rounded-md border border-line text-base text-haze">
          Abrindo o Google…
        </p>
      )}
      {state === "failed" && (
        <p role="alert" className="font-semibold text-ember">
          Não deu para carregar o login do Google. Confira a conexão e recarregue a página.
        </p>
      )}
    </div>
  );
}
