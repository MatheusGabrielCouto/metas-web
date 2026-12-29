"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { preload } from "@/lib/api";
import { PageLink } from "./page-turner";

const PRIMARY =
  "inline-flex min-h-12 items-center justify-center rounded-md bg-ember px-6 py-2.5 text-center font-semibold text-deep shadow-[inset_0_-3px_0_#c9552a,0_0.75rem_1.25rem_-0.5rem_rgb(3_8_25/0.8)] transition duration-200 hover:bg-[#ff9469] active:translate-y-0.5 active:shadow-[inset_0_-1px_0_#c9552a] disabled:opacity-50";
const QUIET =
  "inline-flex min-h-11 items-center text-left text-mist underline decoration-line decoration-2 underline-offset-[6px] transition-colors duration-200 hover:decoration-ember disabled:opacity-50";

type ButtonProps = ComponentProps<"button"> & { quiet?: boolean };
export function Button({ quiet, className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${quiet ? QUIET : PRIMARY} ${className}`} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof PageLink> & { quiet?: boolean };
export function ButtonLink({ quiet, className = "", ...props }: ButtonLinkProps) {
  return <PageLink className={`${quiet ? QUIET : PRIMARY} ${className}`} {...props} />;
}

/** Recebe o foco ao aparecer, para leitores de tela acompanharem a troca de tela. */
export function Title({ children, id }: { children: ReactNode; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  return (
    <h1 ref={ref} id={id} tabIndex={-1} className="text-[2.5rem] leading-[1.06] font-medium tracking-[-0.025em] text-balance sm:text-[3.25rem]">
      {children}
    </h1>
  );
}

type PaperProps = Omit<ComponentProps<"textarea">, "onChange"> & { onChange: (text: string) => void };
export function Paper({ onChange, className = "", rows = 7, ...props }: PaperProps) {
  return (
    <span className={`sheet block py-4 ${className}`}>
      <textarea
        rows={rows}
        className="ruled block w-full resize-none bg-transparent px-6 text-[1.25rem] text-ink caret-ember-deep placeholder:text-ink-soft placeholder:italic focus-visible:outline-offset-[1.125rem]"
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
    </span>
  );
}

export function ErrorText({ children }: { children?: string }) {
  return (
    <p role="alert" className={children ? "font-semibold text-ember" : "sr-only"}>
      {children}
    </p>
  );
}

export function Loading({ error, retry }: { error?: string; retry: () => void }) {
  return (
    <div className="grid min-h-[60dvh] place-content-center gap-3 text-center text-haze" role="status">
      {error ? (
        <>
          <p>{error}</p>
          <Button quiet className="justify-self-center" onClick={retry}>Tentar de novo</Button>
        </>
      ) : (
        <p data-loading className="italic">Abrindo…</p>
      )}
    </div>
  );
}

const BACK =
  "group inline-flex min-h-11 items-center gap-2 rounded-full bg-dusk text-base text-mist shadow-[0_0.5rem_1rem_-0.5rem_rgb(3_8_25/0.9)] transition duration-200 hover:bg-[#263a75] active:scale-95";

const Arrow = () => (
  <svg viewBox="0 0 24 24" className="size-5 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5.500M11.500 5.500 5 12l6.500 6.500" />
  </svg>
);

export const BackLink = () => <PageLink href="/" onPointerEnter={() => void preload("/journey")} className={`${BACK} pointer-events-auto pr-5 pl-3.5`}><Arrow />Meu ano</PageLink>;

/** Volta para "Meu ano". Acompanha a rolagem, para estar sempre à mão. */
export function Back() {
  return (
    <div className="pointer-events-none sticky top-[max(1rem,env(safe-area-inset-top))] z-20 mb-7">
      <BackLink />
    </div>
  );
}

/** Volta um passo dentro da mesma tela. */
export function StepBack({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={`${BACK} size-11 shrink-0 justify-center`}><Arrow /></button>
  );
}

type ChoiceProps = {
  legend: string;
  hideLegend?: boolean;
  name: string;
  options: Record<string, string>;
  value: string | null;
  onChange: (value: string) => void;
  /** Desenho acima do texto; as opções passam a dividir a linha por igual. */
  mark?: (key: string) => ReactNode;
};
export function Choice({ mark, legend, hideLegend, name, options, value, onChange }: ChoiceProps) {
  return (
    <fieldset>
      <legend className={hideLegend ? "sr-only" : "mb-3 text-haze"}>{legend}</legend>
      <div className={mark ? "grid grid-cols-3 gap-2.5" : "flex flex-wrap gap-2"}>
        {Object.entries(options).map(([key, label]) => (
          <label
            key={key}
            className={`inline-flex min-h-11 cursor-pointer items-center rounded-md border border-line ${mark ? "flex-col gap-2 px-1 py-4 text-base" : "px-4"} transition-colors duration-200 hover:border-haze has-checked:border-mist has-checked:bg-mist has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ember`}
          >
            <input type="radio" className="sr-only" name={name} checked={value === key} onChange={() => onChange(key)} />
            {mark?.(key)}
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
