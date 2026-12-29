import type { CheckInState, GoalEvent, GoalStatus } from "./api";

export const AREAS: Record<string, string> = {
  saude: "Saúde",
  dinheiro: "Dinheiro",
  relacoes: "Relações",
  trabalho: "Trabalho",
  aprendizado: "Aprendizado",
  lazer: "Lazer",
  espiritualidade: "Espiritualidade",
};

export const STATUS: Record<GoalStatus, string> = {
  ACTIVE: "Em curso",
  PAUSED: "Em pausa",
  LET_GO: "Você deixou ir",
  DONE: "Concluída",
};

export const CHECKIN: Record<CheckInState, string> = {
  WALKING: "Caminhando",
  STUCK: "Parada",
  DONE: "Concluída",
};

export const EVENT: Record<GoalEvent["type"], string> = {
  EDITED: "Você editou esta meta",
  PAUSED: "Você pausou",
  RESUMED: "Você retomou",
  LET_GO: "Você deixou ir",
  DONE: "Você concluiu",
};

export function monthName(month: string) {
  const [year, m] = month.split("-").map(Number);
  return new Date(year, m - 1, 15).toLocaleDateString("pt-BR", { month: "long" });
}

export const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
