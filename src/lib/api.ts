import { claimDrafts } from "./drafts";

export type GoalStatus = "ACTIVE" | "PAUSED" | "LET_GO" | "DONE";
export type CheckInState = "WALKING" | "STUCK" | "DONE";
export type CheckIn = { id: string; month: string; state: CheckInState; phrase: string };
export type GoalEvent = {
  id: string;
  type: "EDITED" | "PAUSED" | "RESUMED" | "LET_GO" | "DONE";
  note: string;
  createdAt: string;
};
export type GoalFields = { what: string; why: string; firstStep: string; area: string | null };
export type Goal = GoalFields & { id: string; status: GoalStatus; createdAt: string };
export type GoalHistory = Goal & { checkIns: CheckIn[]; events: GoalEvent[] };
export type Journey = {
  year: number;
  proudOf: string;
  leaveBehind: string;
  completedAt: string | null;
  letter: { sealedAt: string | null; opensAt: string; open: boolean };
  checkIn: { month: string; open: boolean; pending: boolean };
  goals: (Goal & { lastCheckIn: CheckIn | null })[];
};

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/**
 * Última resposta de cada leitura, para a próxima tela já entrar preenchida.
 * Qualquer gravação descarta tudo, inclusive leituras que estavam a caminho.
 */
let saved = new Map<string, unknown>();
export const lastRead = <T>(path: string) => saved.get(path) as T | undefined;
export const preload = async (path: string) => {
  if (!saved.has(path)) await api(path).catch(() => {}); // a tela mostra o erro, se persistir
};

export async function api<T = void>(path: string, method = "GET", body?: unknown): Promise<T> {
  if (method !== "GET") saved = new Map();
  const reads = saved;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Sem conexão. O que você escreveu continua aqui.", 0);
  }
  if (res.status === 401) {
    window.location.replace("/entrar");
    return new Promise<never>(() => {}); // a página está saindo
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    // Mensagens de validação vêm em lista e em inglês; as nossas são texto.
    const message =
      res.status < 500 && typeof data?.message === "string"
        ? data.message
        : "Não deu para salvar agora. Tente de novo em instantes.";
    throw new ApiError(message, res.status);
  }
  if (method !== "GET") saved = new Map();
  if (res.status === 204) return undefined as T;
  const data = await res.json();
  if (data?.ownerId) claimDrafts(data.ownerId);
  if (method === "GET") reads.set(path, data);
  return data;
}
