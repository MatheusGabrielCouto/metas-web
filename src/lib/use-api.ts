import { useCallback, useEffect, useState } from "react";
import { api, lastRead } from "./api";

export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Algo não funcionou. Tente de novo.";

export function useApi<T>(path: string) {
  const [state, setState] = useState<{ data?: T; error?: string }>(() => ({ data: lastRead<T>(path) }));
  const reload = useCallback(
    () =>
      api<T>(path).then(
        (data) => setState({ data }),
        (error) => setState((old) => ({ ...old, error: errorText(error) })),
      ),
    [path],
  );
  useEffect(() => {
    void reload();
  }, [reload]);
  return { ...state, reload };
}

/** Executa um envio, guardando erro e bloqueando toque duplo. */
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (action: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, submit };
}
