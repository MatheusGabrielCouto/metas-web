import { useCallback, useState } from "react";

const PREFIX = "rascunho:";
const OWNER = "rascunhos-de";

/** Rascunhos ficam só neste aparelho, até serem salvos. */
export function clearDrafts(prefix = "") {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(PREFIX + prefix)) localStorage.removeItem(key);
  }
}

/** Se outra pessoa entrar neste aparelho, os rascunhos da anterior somem. */
export function claimDrafts(ownerId: string) {
  if (localStorage.getItem(OWNER) === ownerId) return;
  clearDrafts();
  localStorage.setItem(OWNER, ownerId);
}

/** Use apenas em componentes que aparecem depois de a API responder. */
export function useDraft<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(PREFIX + key);
      return saved === null ? initial : (JSON.parse(saved) as T);
    } catch {
      return initial;
    }
  });
  const update = useCallback(
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(next));
      } catch {
        // Sem espaço no aparelho: o texto segue na tela.
      }
    },
    [key],
  );
  return [value, update] as const;
}
