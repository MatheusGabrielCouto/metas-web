/** A biblioteca não publica tipos; aqui está só o que usamos. */
declare module "page-flip" {
  type Point = { x: number; y: number };
  export class PageFlip {
    constructor(root: HTMLElement, settings: Record<string, number | string | boolean>);
    loadFromHTML(pages: HTMLElement[]): void;
    destroy(): void;
    getSettings(): { useMouseEvents: boolean };
    getPage(index: number): { getTemporaryCopy(): { getElement(): HTMLElement } | null };
    getFlipController(): { start(at: Point): boolean; fold(at: Point): void };
    getRender(): { update(): void; drawFrame(): void };
  }
}
