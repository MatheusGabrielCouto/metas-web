"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { Seal } from "./seal";

type Props = {
  /** 0: o sol está atrás das colinas. 1: já nasceu. */
  dawn?: number;
  /** Uma casa por meta; true = luz acesa. */
  houses?: boolean[];
  /** Quanto o sol sobe, em px */
  rise?: number;
  /** Posição horizontal do sol */
  sun?: string;
  delay?: number;
  className?: string;
  children?: ReactNode;
};

const HOUSES = [
  { x: 706, y: 299, s: 1 },
  { x: 842, y: 280, s: 1.12 },
  { x: 772, y: 296, s: 0.86 },
  { x: 908, y: 267, s: 0.9 },
  { x: 640, y: 302, s: 0.94 },
];
const TREES = [
  [120, 268, 1.1], [152, 266, 0.8], [318, 262, 1], [560, 303, 0.9], [586, 307, 1.25], [962, 270, 1.2], [988, 266, 0.85],
  [1180, 250, 1], [1212, 251, 1.3], [1420, 284, 0.9], [1452, 290, 1.15],
];
const STARS = [
  [90, 60, 5], [210, 130, 3], [335, 40, 4], [450, 110, 6], [600, 50, 3], [655, 128, 4], [742, 34, 6], [830, 96, 3],
  [905, 28, 4], [985, 118, 3], [1110, 62, 6], [1230, 126, 3], [1345, 44, 4], [1490, 98, 5],
];
const spark = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`;

const VIEW = { viewBox: "0 0 1600 400", "aria-hidden": true } as const;

/** Paisagem noturna de papel recortado, em camadas. É decorativa. */
export function Scene({ dawn = 0.1, houses = [], rise = 96, sun = "76%", delay = 0, className = "h-52 sm:h-72 lg:h-84", children }: Props) {
  const still = useReducedMotion();
  const { scrollY } = useScroll();
  const far = useTransform(scrollY, [0, 500], [0, still ? 0 : 90]);
  const middle = useTransform(scrollY, [0, 500], [0, still ? 0 : 36]);
  const slow = { duration: 1.9, delay, ease: [0.16, 1, 0.3, 1] as const };
  return (
    <div className={`scene ${className}`} style={{ "--sun": sun } as React.CSSProperties}>
      <div className="scene-sky" />
      <motion.div className="scene-dawn" initial={{ opacity: 0.25 }} animate={{ opacity: 0.25 + dawn * 0.75 }} transition={slow} />
      <svg {...VIEW} preserveAspectRatio="xMidYMin slice">
        <path fill="#c9d3ec" opacity=".75" d={STARS.map(([x, y, r]) => spark(x, y, r)).join("")} />
      </svg>
      <motion.div className="absolute inset-0" style={{ y: far }} aria-hidden="true">
        <motion.div className="scene-sun" initial={{ y: 0 }} animate={{ y: -dawn * rise }} transition={slow}>
          <Seal className="w-full" />
        </motion.div>
      </motion.div>
      {children && <motion.div className="absolute inset-0" style={{ y: far }}>{children}</motion.div>}
      <motion.svg {...VIEW} preserveAspectRatio="xMidYMax slice" style={{ y: middle }}>
        <g className="layer">
          <path fill="#263a75" d="M-20 250C120 215 210 190 330 205S560 265 690 235 900 150 1040 172 1290 262 1400 238 1550 200 1620 212V480H-20z" />
          <path fill="none" stroke="#4459a0" strokeWidth="1.5" d="M-20 250C120 215 210 190 330 205S560 265 690 235 900 150 1040 172 1290 262 1400 238 1550 200 1620 212" />
        </g>
      </motion.svg>
      <svg {...VIEW} preserveAspectRatio="xMidYMax slice">
        <g>
          {TREES.map(([x, y, s]) => (
            <path key={x} fill="#1a2a5c" transform={`translate(${x} ${y}) scale(${s})`} d="M-2 22V6H-13L-6-7H-10L0-28 10-7H6L13 6H2V22z" />
          ))}
          <AnimatePresence>
            {houses.slice(0, HOUSES.length).map((lit, i) => (
              <g key={i} transform={`translate(${HOUSES[i].x} ${HOUSES[i].y}) scale(${HOUSES[i].s})`}>
                <motion.g
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  exit={{ scaleY: 0 }}
                  transition={{ type: "spring", duration: 0.7, bounce: 0.3, delay: delay + 0.15 + i * 0.09 }}
                  style={{ transformBox: "fill-box", originY: 1 }}
                >
                  <path fill="#3b5096" d="M9-38h7v16H9z" />
                  <path fill="#30448a" d="M-20-18H20V26H-20z" />
                  <path fill="#5268b2" d="M-27-15 0-39 27-15 21-13H-21z" />
                  <motion.path
                    d="M-13-6h9V7h-9zM4-6h9V7H4z"
                    initial={{ fill: "#1a2858" }}
                    animate={{ fill: lit ? "#f2794b" : "#1a2858" }}
                    transition={{ delay: delay + 0.6 + i * 0.12, duration: 0.35 }}
                  />
                </motion.g>
              </g>
            ))}
          </AnimatePresence>
        </g>
        <g className="layer">
          <path fill="#192754" d="M-20 304C150 262 290 258 430 285S700 330 860 290 1130 232 1290 262 1510 318 1620 296V420H-20z" />
          <path fill="none" stroke="#31447f" strokeWidth="1.5" d="M-20 304C150 262 290 258 430 285S700 330 860 290 1130 232 1290 262 1510 318 1620 296" />
        </g>
        <path className="layer" fill="#101b3d" d="M-20 354C200 322 380 318 560 342S900 372 1080 346 1420 318 1620 340V420H-20z" />
      </svg>
    </div>
  );
}

/** Coluna de conteúdo no céu, com a paisagem fechando a tela embaixo. */
export function Page({ children, wide, ...scene }: Props & { wide?: boolean }) {
  return (
    <main className="flex min-h-dvh flex-col bg-deep">
      <div className={`mx-auto w-full px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-10 ${wide ? "max-w-[44rem]" : "max-w-[38rem]"}`}>{children}</div>
      <div className="mt-auto"><Scene {...scene} /></div>
    </main>
  );
}
