"use client";

import { useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { APP_NAME } from "@/lib/config";
import { useSubmit } from "@/lib/use-api";
import { Mark, type MarkKind } from "./marks";
import { ErrorText } from "./ui";

type PushState = "loading" | "unsupported" | "off" | "on" | "denied";

const isApple = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isInstalled = () => matchMedia("(display-mode: standalone)").matches;
const pushSupported = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

async function subscription() {
  const registration = await navigator.serviceWorker.getRegistration();
  return registration?.pushManager.getSubscription() ?? null;
}

/** Para o "Sair": este aparelho deixa de receber avisos da conta. */
export async function disablePush() {
  if (!pushSupported()) return;
  const current = await subscription();
  if (!current) return;
  await api("/push/unsubscribe", "POST", { endpoint: current.endpoint });
  await current.unsubscribe();
}

function decodeKey(key: string) {
  const base64 = key.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

function googleCalendarUrl() {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Encontro do mês: ${APP_NAME}`,
    dates: "20270201T190000/20270201T191500",
    ctz: "America/Sao_Paulo",
    recur: "RRULE:FREQ=MONTHLY;COUNT=11",
    details: `${window.location.origin}/encontro`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** Só no navegador: use depois de a API responder. */
export function Reminders() {
  const [push, setPush] = useState<PushState>("loading");
  const [canInstall, setCanInstall] = useState(() => Boolean(window.installEvent));
  const { busy, error, submit } = useSubmit();

  useEffect(() => {
    const update = () => setCanInstall(Boolean(window.installEvent));
    window.addEventListener("pode-instalar", update);
    const check = async (): Promise<PushState> => {
      if (!pushSupported()) return "unsupported";
      if (Notification.permission === "denied") return "denied";
      return (await subscription()) ? "on" : "off";
    };
    check().then(setPush, () => setPush("unsupported"));
    return () => window.removeEventListener("pode-instalar", update);
  }, []);

  const enable = () =>
    submit(async () => {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return setPush(permission === "denied" ? "denied" : "off");
      const { key } = await api<{ key: string | null }>("/push/key");
      if (!key) throw new Error("Os avisos ainda não estão disponíveis. Use o calendário por enquanto.");
      const registration = await navigator.serviceWorker.ready;
      const created = await registration.pushManager
        .subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(key) })
        .catch(() => {
          throw new Error("Este navegador não conseguiu ligar os avisos. Use o calendário.");
        });
      const { endpoint, keys } = created.toJSON();
      await api("/push/subscribe", "POST", { endpoint, keys });
      setPush("on");
    });

  const install = async () => {
    await window.installEvent?.prompt();
    window.installEvent = undefined;
    setCanInstall(false);
  };

  const needsInstall = push === "unsupported" && isApple() && !isInstalled();
  const canToggle = push === "on" || push === "off";
  const toggle = () => (push === "on" ? submit(async () => { await disablePush(); setPush("off"); }) : enable());

  return (
    <div className="grid gap-3">
      <div className={CARD}>
        {canToggle ? (
          <button type="button" role="switch" aria-checked={push === "on"} disabled={busy} onClick={toggle} className="group w-full rounded-md p-4 text-left">
            <Row icon="BELL" label="Avisos mensais" hint={push === "on" ? "Ligados neste aparelho. Suas metas não aparecem na tela bloqueada." : "Neste aparelho, sem mostrar suas metas na tela bloqueada."}>
              <span aria-hidden="true" className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 ${push === "on" ? "bg-ember" : "bg-line"} ${busy ? "opacity-60" : ""}`}>
                <span className={`absolute top-1 left-1 size-6 rounded-full shadow-[0_2px_4px_rgb(3_8_25/0.5)] transition duration-300 ease-out ${push === "on" ? "translate-x-6 bg-deep" : "bg-mist"}`} />
              </span>
            </Row>
          </button>
        ) : (
          <div className="p-4">
            <Row
              icon="BELL"
              label="Avisos mensais"
              hint={
                push === "loading" ? "Verificando…"
                : push === "denied" ? "Estão bloqueados nas configurações do navegador. Libere por lá ou use o calendário."
                : needsInstall ? "No iPhone, eles só funcionam com o app na tela de início. Veja como logo abaixo."
                : "Este navegador não oferece avisos. O calendário funciona do mesmo jeito."
              }
            />
          </div>
        )}
        {error && <div className="px-4 pb-4"><ErrorText>{error}</ErrorText></div>}
      </div>

      <div className={`${CARD} p-4`}>
        <Row icon="CALENDAR" label="No seu calendário" hint="Um evento todo dia 1º, às 19h, de fevereiro a dezembro." />
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <a className={OPTION} href={googleCalendarUrl()} target="_blank" rel="noreferrer">Google Agenda</a>
          <a className={OPTION} href="/lembrete.ics">Apple e outros</a>
        </div>
      </div>

      {!isInstalled() && canInstall && (
        <button type="button" onClick={install} className={`${CARD} group p-4 text-left transition-colors duration-200 hover:bg-[#22346a]`}>
          <Row icon="PHONE" label="Instalar o app" hint="Ele abre como os outros apps, sem passar pelo navegador." />
        </button>
      )}
      {!isInstalled() && !canInstall && isApple() && (
        <div className={`${CARD} p-4`}>
          <Row icon="PHONE" label="Pôr na tela de início" hint="Ele passa a abrir como os outros apps." />
          <ol className="mt-4 grid gap-2 border-t border-line pt-4 text-base">
            <li>1. No Safari, toque em <strong className="font-semibold">Compartilhar</strong>.</li>
            <li>2. Escolha <strong className="font-semibold">Adicionar à Tela de Início</strong>.</li>
            <li>3. Abra o app por lá e ligue os avisos.</li>
          </ol>
        </div>
      )}
    </div>
  );
}

const CARD = "rounded-md bg-dusk shadow-[0_0.75rem_1.25rem_-0.75rem_rgb(3_8_25/0.8)]";
const OPTION =
  "inline-flex min-h-12 items-center justify-center rounded-md border border-[#4a5c98] px-4 text-center font-medium transition-colors duration-200 hover:border-mist hover:bg-[#22346a]";

function Row({ icon, label, hint, children }: { icon: MarkKind; label: string; hint: string; children?: ReactNode }) {
  return (
    <span className="flex items-center gap-4">
      <Mark kind={icon} className="size-12 text-haze transition-transform duration-300 ease-out group-hover:-translate-y-0.5" />
      <span className="min-w-0 flex-1">
        <span className="block text-xl font-medium">{label}</span>
        <span className="block text-base leading-snug text-haze">{hint}</span>
      </span>
      {children}
    </span>
  );
}
