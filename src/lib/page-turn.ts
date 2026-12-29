import { MotionGlobalConfig } from "motion/react";
import { flushSync } from "react-dom";

/**
 * Troca de telas como página de livro.
 *
 * 1. `begin` cobre o app com uma cópia parada da tela atual;
 * 2. a tela muda por baixo, sem ninguém ver;
 * 3. `finish` copia a tela nova e dobra uma página sobre a outra.
 *
 * As duas páginas são cópias paradas, então nada se redesenha durante a virada.
 */
export type Direction = "avancar" | "voltar";
type Turn = { direction: Direction; cover: HTMLElement; page: HTMLElement; scroll: number; finishing: boolean; end: () => void };

const DURATION = 900;
const WAIT_FOR_CONTENT = 700;
let current: Turn | null = null;

export const loadBook = () => import("page-flip");
const frame = () => new Promise(requestAnimationFrame);

function photograph(main: HTMLElement) {
  const copy = main.cloneNode(true) as HTMLElement;
  // A cópia não leva o que foi digitado; e sem `name` não disputa a seleção com o original.
  const typed = main.querySelectorAll("textarea");
  copy.querySelectorAll("textarea").forEach((field, i) => { field.value = typed[i].value; });
  copy.querySelectorAll("input").forEach((field) => field.removeAttribute("name"));
  const page = document.createElement("div");
  page.className = "livro-pagina";
  page.append(copy);
  return page;
}

export function begin(direction: Direction) {
  current?.end();
  const main = document.querySelector("main");
  if (!main || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const cover = document.createElement("div");
  cover.className = "livro";
  cover.inert = true;
  const page = photograph(main);
  const scroll = window.scrollY;
  cover.append(page);
  document.body.append(cover);
  page.scrollTop = scroll;

  // A tela nova entra na cópia já pronta: casas de pé, sol no lugar.
  MotionGlobalConfig.skipAnimations = true;
  const giveUp = setTimeout(() => turn.end(), 5000);
  const turn: Turn = {
    direction, cover, page, scroll, finishing: false,
    end: () => {
      clearTimeout(giveUp);
      cover.remove();
      if (current !== turn) return;
      current = null;
      MotionGlobalConfig.skipAnimations = false;
    },
  };
  current = turn;
}

export async function finish() {
  const turn = current;
  if (!turn || turn.finishing) return;
  turn.finishing = true;
  try {
    const [{ PageFlip }] = await Promise.all([loadBook(), contentReady()]);
    if (current === turn) await fold(turn, PageFlip);
  } catch {
    // Sem a biblioteca (rede caiu), a tela nova só aparece.
  } finally {
    turn.end();
  }
}

/** Muda o estado de uma tela virando a página. */
export function turnPage(direction: Direction, change: () => void) {
  begin(direction);
  flushSync(change);
  void finish();
}

async function contentReady() {
  const limit = performance.now() + WAIT_FOR_CONTENT;
  await frame();
  while (document.querySelector("body > main [data-loading]") && performance.now() < limit) await frame();
  await frame();
}

async function fold({ direction, cover, page: old, scroll }: Turn, PageFlip: typeof import("page-flip").PageFlip) {
  const main = document.querySelector<HTMLElement>("body > main");
  if (!main) return;
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const forward = direction === "avancar";
  const fresh = photograph(main);
  const root = document.createElement("div");
  cover.append(root);

  // Voltar é a mesma virada ao contrário: o recuo da biblioteca só desliza, sem dobra.
  const book = new PageFlip(root, {
    width, height, startPage: 0, usePortrait: true, autoSize: false,
    maxShadowOpacity: 0.55, useMouseEvents: false, showPageCorners: false,
  });
  // A biblioteca liga um laço de quadros que nunca desliga, nem com destroy().
  // Ela não chega a ligá-lo; quem desenha cada quadro somos nós.
  const native = window.requestAnimationFrame;
  window.requestAnimationFrame = () => 0;
  try {
    book.loadFromHTML(forward ? [old, fresh] : [fresh, old]);
  } finally {
    window.requestAnimationFrame = native;
  }

  try {
    const flip = book.getFlipController();
    const render = book.getRender();
    render.update();
    if (!flip.start({ x: width - 10, y: height - 2 })) return;
    const verso = book.getPage(0).getTemporaryCopy()?.getElement();
    if (verso) {
      verso.replaceChildren();
      verso.classList.add("livro-verso");
    }

    const at = (progress: number) => {
      const x = width * (0.985 - 1.98 * progress);
      // A ponta sobe em arco e pousa, como a mão levaria.
      const y = height * (0.995 - 0.16 * Math.sin(Math.PI * progress));
      flip.fold({ x, y });
      render.drawFrame();
    };
    const show = (t: number) => at(forward ? t : 1 - t);
    show(0);
    old.scrollTop = scroll;
    fresh.scrollTop = window.scrollY;
    await frame(); // o primeiro quadro paga a pintura das cópias

    const start = performance.now();
    for (let t = 0; t < 1 && cover.isConnected; ) {
      t = Math.min(1, (((await frame()) as number) - start) / DURATION);
      const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      show(Math.max(0, eased));
    }
  } finally {
    book.getSettings().useMouseEvents = true; // só assim destroy() solta o ouvinte de resize
    book.destroy();
  }
}
