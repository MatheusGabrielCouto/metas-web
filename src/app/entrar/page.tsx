import { Scene } from "@/components/scene";
import { YEAR } from "@/lib/config";
import { DevLogin } from "./dev-login";

const ERRORS: Record<string, string> = {
  config: "O login com Google ainda não foi configurado.",
  login: "O login não foi concluído. Tente de novo.",
};
const COLUMN = "mx-auto w-full max-w-[68rem] px-6";

export default async function Enter({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  return (
    <main className="flex min-h-dvh flex-col bg-night">
      <div className="bg-deep">
        <div className={`${COLUMN} grid justify-items-start gap-6 pt-[max(3.5rem,9dvh)] pb-6`}>
          <h1 className="max-w-[11ch] text-[3.5rem] leading-[0.95] font-medium tracking-[-0.035em] sm:text-[5.5rem]">
            O que você quer de {YEAR}?
          </h1>
          <p className="max-w-[34ch] text-xl leading-normal sm:text-2xl">
            Escolha até cinco metas, escreva uma carta para você e volte uma vez por mês para contar como está indo.
          </p>
          {erro && <p role="alert" className="font-semibold text-ember">{ERRORS[erro] ?? ERRORS.login}</p>}
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            {/* Navegação completa: esta rota redireciona para o Google. */}
            <a href="/api/auth/google" className="inline-flex min-h-13 items-center rounded-md bg-ember px-7 text-xl font-semibold text-deep shadow-[inset_0_-3px_0_#c9552a,0_0.75rem_1.25rem_-0.5rem_rgb(3_8_25/0.8)] transition duration-200 hover:bg-[#ff9469] active:translate-y-0.5">
              Entrar com Google
            </a>
            {process.env.NODE_ENV === "development" && <DevLogin />}
          </div>
        </div>
      </div>
      <div className="flex-1 bg-deep"><Scene dawn={0.75} rise={150} houses={[true, true, true]} className="h-full min-h-72 sm:min-h-96" /></div>
      <p className={`${COLUMN} pt-2 pb-[max(2rem,env(safe-area-inset-bottom))] text-base text-haze`}>
        <span className="block max-w-[62ch]">
          Seus amigos não veem o que você escreve. Quem mantém este app tem acesso técnico ao banco de dados,
          onde metas e cartas ficam guardadas, e se compromete a não ler.
        </span>
      </p>
    </main>
  );
}
