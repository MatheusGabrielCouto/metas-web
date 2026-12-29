"use client";

import { useEffect } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };
declare global {
  interface Window { installEvent?: InstallEvent }
}

/** Registra o service worker e guarda o convite de instalação do Android. */
export function Pwa() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    }
    const keep = (event: Event) => {
      event.preventDefault();
      window.installEvent = event as InstallEvent;
      window.dispatchEvent(new Event("pode-instalar"));
    };
    window.addEventListener("beforeinstallprompt", keep);
    return () => window.removeEventListener("beforeinstallprompt", keep);
  }, []);
  return null;
}
