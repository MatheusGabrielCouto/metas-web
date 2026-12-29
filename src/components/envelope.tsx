"use client";

import { animate, cubicBezier, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";
import { YEAR } from "@/lib/config";
import { Seal } from "./seal";

/*
 * Uma única linha do tempo, em segundos, move tudo:
 *   0,0 a 1,3  a carta dobra em três
 *   1,3 a 2,2  sobe um pouco e entra no envelope
 *   2,1 a 2,8  a aba fecha
 *   2,8 a 3,3  a cera se espalha
 *   3,3 a 4,3  o carimbo desce, marca e sai
 * Abrir parte o lacre e percorre a mesma linha ao contrário.
 */
const PRESS = 3.62;
const END = 4.3;
const FLAP_SHUT = 2.8;
const CRACK = 0.6;
const REWIND = 2.4;
export const PRESS_S = PRESS;

/** Quanto esperar pela animação. Quem pede menos movimento não espera. */
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const sealingTime = () => (calm() ? 250 : 4500);
export const openingTime = () => (calm() ? 250 : (CRACK + REWIND) * 1000 + 250);

const inOut = cubicBezier(0.6, 0, 0.25, 1);
const out = cubicBezier(0.16, 1, 0.3, 1);
const drop = cubicBezier(0.6, 0, 0.9, 0.5);

function useSegment<T extends string | number>(time: MotionValue<number>, at: number[], values: T[], ease = inOut) {
  return useTransform(time, at, values, { ease });
}

type Props = { sealed: boolean; size?: string; text?: string };

/** Mudar `sealed` anima. No primeiro desenho aparece já no estado final. */
export function Envelope({ sealed, size = "1rem", text = "" }: Props) {
  const still = useReducedMotion();
  const time = useMotionValue(sealed ? END : 0);
  const crack = useMotionValue(0);
  const previous = useRef(sealed);

  useEffect(() => {
    if (previous.current === sealed) return;
    previous.current = sealed;
    if (still) {
      time.set(sealed ? END : 0);
      return;
    }
    if (sealed) {
      crack.set(0);
      const run = animate(time, END, { duration: END, ease: "linear" });
      const buzz = setTimeout(() => navigator.vibrate?.(35), PRESS * 1000);
      return () => { run.stop(); clearTimeout(buzz); };
    }
    const split = animate(crack, 1, { duration: CRACK, ease: [0.2, 0.7, 0.3, 1] });
    const open = setTimeout(() => {
      time.set(FLAP_SHUT);
      animate(time, 0, { duration: REWIND, ease: "linear" });
    }, CRACK * 1000);
    return () => { split.stop(); clearTimeout(open); };
  }, [sealed, still, time, crack]);

  // Carta
  const bottomFold = useSegment<number>(time, [0, 0.75], [0, 180]);
  const topFold = useSegment<number>(time, [0.5, 1.25], [0, -180]);
  const bottomShade = useTransform(bottomFold, [0, 90, 180], [0, 0.4, 0.06]);
  const topShade = useTransform(topFold, [0, -90, -180], [0, 0.3, 0]);
  // Folga mínima entre as folhas dobradas, para uma não atravessar a outra.
  const bottomLift = useTransform(bottomFold, [90, 180], [0, 0.5]);
  const topLift = useTransform(topFold, [-90, -180], [0, 1]);
  const letterY = useSegment<string>(time, [1.1, 1.45, 2.2], ["-7.2em", "-8em", "2.6em"]);
  const letterTilt = useSegment<number>(time, [0, 1.2], [-1.6, 0]);
  // Dobrada e acima do envelope, ela passa para trás da frente dele.
  const letterLayer = useTransform(time, (t) => (t < 1.45 ? 6 : 2));
  // Envelope
  const flapTurn = useSegment<number>(time, [2.1, FLAP_SHUT], [180, 0]);
  const flapLayer = useTransform(flapTurn, (angle) => (angle > 90 ? 1 : 4));
  const flapShade = useTransform(flapTurn, [0, 90, 180], [0, 0.45, 0]);
  const flapShadow = useSegment<number>(time, [2.45, FLAP_SHUT], [0, 1]);
  const settle = useTransform(time, [PRESS - 0.02, PRESS + 0.07, PRESS + 0.35], [1, 0.972, 1]);
  const sink = useTransform(time, [PRESS - 0.02, PRESS + 0.07, PRESS + 0.35], ["0em", "0.35em", "0em"]);
  // Cera e carimbo
  const waxSize = useTransform(time, [2.8, 3.25, PRESS, PRESS + 0.1, PRESS + 0.3], [0, 0.86, 0.88, 1.07, 1], { ease: [out, inOut, out, inOut] });
  const waxVisible = useTransform(() => (time.get() > 2.8 ? 1 - Math.max(0, crack.get() - 0.55) / 0.45 : 0));
  const printed = useTransform(time, (t) => (t >= PRESS ? 1 : 0));
  const stampSize = useTransform(time, [3.2, PRESS, PRESS + 0.18, END], [1.7, 1, 1, 1.6], { ease: [drop, inOut, inOut] });
  const stampVisible = useTransform(time, [3.2, 3.3, END - 0.16, END], [0, 1, 1, 0]);
  const stampY = useTransform(time, [3.2, PRESS, PRESS + 0.18, END], ["-15em", "0em", "0em", "-15em"], { ease: [drop, inOut, inOut] });
  const stampShadow = useTransform(stampSize, [1, 1.7], ["0.15em", "9em"]);
  const glow = useTransform(time, [PRESS, PRESS + 0.12, END], [0, 0.55, 0]);
  const left = { x: useTransform(crack, [0, 1], ["0em", "-1.7em"]), rotate: useTransform(crack, [0, 1], [0, -26]) };
  const right = { x: useTransform(crack, [0, 1], ["0em", "1.7em"]), rotate: useTransform(crack, [0, 1], [0, 22]) };
  const fall = useTransform(crack, [0, 1], ["0em", "1.6em"]);

  return (
    <motion.div className="envelope" style={{ fontSize: size, scale: settle, y: sink }} aria-hidden="true">
      <svg viewBox="0 0 190 125" className="envelope-back">
        <rect width="190" height="125" rx="2.5" fill="#1b2a5a" />
        <Lining />
      </svg>

      <motion.div className="envelope-flap" style={{ rotateX: flapTurn, transformPerspective: 900, zIndex: flapLayer, originY: 0 }}>
        <svg viewBox="0 0 190 82" className="face">
          <path fill="#5870b5" d="M2 0H188Q190 0 189 1.500L104 74Q95 81.500 86 74L1 1.500Q0 0 2 0z" />
          <path fill="none" stroke="#7d93d2" strokeWidth=".9" d="M1 1.500 86 74Q95 81.500 104 74L189 1.500" />
          <motion.path fill="#0b1430" style={{ opacity: flapShade }} d="M0 0H190L104 74Q95 81.500 86 74z" />
        </svg>
        <svg viewBox="0 0 190 82" className="face face-back">
          <path fill="#415693" d="M2 82H188Q190 82 189 80.500L104 8Q95 .500 86 8L1 80.500Q0 82 2 82z" />
          <path fill="#223469" d="M12 82H178L102 16Q95 10.500 88 16z" />
          <g fill="#4a5f9f">{[[95, 34], [77, 50], [113, 50], [95, 62], [59, 68], [131, 68]].map(([x, y]) => <Spark key={`${x}-${y}`} x={x} y={y} />)}</g>
        </svg>
      </motion.div>

      <motion.div className="envelope-letter" style={{ y: letterY, rotate: letterTilt, zIndex: letterLayer, transformPerspective: 1100 }}>
        <Panel part={1} text={text} />
        <motion.div className="hinge" style={{ top: "100%", rotateX: bottomFold, originY: 0, z: bottomLift }}>
          <Panel part={2} text={text} shade={bottomShade} />
          <PanelBack shade={bottomShade} />
        </motion.div>
        <motion.div className="hinge" style={{ top: "-100%", rotateX: topFold, originY: 1, z: topLift }}>
          <Panel part={0} text={text} shade={topShade} />
          <PanelBack shade={topShade} />
        </motion.div>
      </motion.div>

      <svg viewBox="0 0 190 125" className="envelope-front">
        <defs>
          <linearGradient id="env-bottom" x2="0" y2="1"><stop stopColor="#4c62a6" /><stop offset="1" stopColor="#41569a" /></linearGradient>
          <clipPath id="env-pocket"><path d="M0 1 95 66 190 1V122.500Q190 125 187.500 125H2.500Q0 125 0 122.500z" /></clipPath>
          <filter id="env-soft" x="-10%" y="-10%" width="120%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <g clipPath="url(#env-pocket)">
          <path fill="#3b508f" d="M0 0H190V125H0z" />
          <path fill="#374b88" d="M190 0 93 67 190 125z" />
          <path fill="#0b1430" opacity=".35" filter="url(#env-soft)" d="M0 126 86 71Q95 65 104 71L190 126z" />
          <path fill="url(#env-bottom)" d="M0 126 86 73Q95 67 104 73L190 126z" />
          <path fill="none" stroke="#6379bd" strokeWidth=".8" d="M0 126 86 73Q95 67 104 73L190 126" />
          <motion.path fill="#060d26" style={{ opacity: flapShadow }} fillOpacity=".55" filter="url(#env-soft)" d="M0 3 86 78Q95 86 104 78L190 3z" />
        </g>
        <path fill="none" stroke="#6379bd" strokeWidth=".8" d="M0 1 95 66 190 1" />
        <text x="95" y="117" textAnchor="middle" fontSize="9.500" fontStyle="italic" fill="#d3dcf2">Para mim, em dezembro de {YEAR}</text>
      </svg>

      <motion.div className="envelope-glow" style={{ opacity: glow }} />
      <motion.div className="envelope-seal" style={{ scale: waxSize, opacity: waxVisible }}>
        {[{ move: left, clip: "polygon(0 0, 57% 0, 44% 26%, 56% 50%, 44% 73%, 53% 100%, 0 100%)" },
          { move: right, clip: "polygon(100% 0, 56.5% 0, 43.5% 26%, 55.5% 50%, 43.5% 73%, 52.5% 100%, 100% 100%)" }].map(({ move, clip }) => (
          <motion.div key={clip} className="absolute inset-0" style={{ ...move, y: fall, clipPath: clip }}>
            <Seal plain className="absolute inset-0" />
            <motion.div className="absolute inset-0" style={{ opacity: printed }}><Seal /></motion.div>
          </motion.div>
        ))}
      </motion.div>
      <Stamp scale={stampSize} opacity={stampVisible} y={stampY} lift={stampShadow} />
    </motion.div>
  );
}

const Spark = ({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) => (
  <path d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`} />
);

/** Forro estrelado no fundo do envelope. */
const Lining = () => (
  <g fill="#33467f">
    {[12, 30, 48, 66].flatMap((y, row) => Array.from({ length: 10 }, (_, i) => <Spark key={`${y}-${i}`} x={(row % 2 ? 9 : 19) + i * 19} y={y} />))}
  </g>
);

/** Um terço da carta. As três partes mostram o mesmo texto, deslocado. */
function Panel({ part, text, shade }: { part: number; text: string; shade?: MotionValue<number> }) {
  return (
    <div className="face letter-panel">
      <p style={{ top: `${-4.6 * part}em` }}><span>{text}</span></p>
      {shade && <motion.i style={{ opacity: shade }} />}
    </div>
  );
}

const PanelBack = ({ shade }: { shade: MotionValue<number> }) => (
  <div className="face face-back letter-panel letter-panel-back"><motion.i style={{ opacity: shade }} /></div>
);

/** Carimbo visto de cima: a sombra encurta conforme ele encosta na cera. */
function Stamp({ scale, opacity, y, lift }: { scale: MotionValue<number>; y: MotionValue<string>; opacity: MotionValue<number>; lift: MotionValue<string> }) {
  return (
    <motion.div className="envelope-stamp" style={{ scale, opacity, y }}>
      <motion.div className="stamp-shadow" style={{ y: lift }} />
      <svg viewBox="-50 -50 100 100" className="absolute inset-0">
        <circle r="48" fill="#8fa2d6" />
        <circle r="44" fill="#6b80bf" />
        <circle r="30" fill="#1d2c5e" />
        <circle r="26" fill="#2c3f7c" />
        <path fill="none" stroke="#5f75b6" strokeWidth="3" strokeLinecap="round" d="M-17-9A19 19 0 0 1-3-19" />
      </svg>
    </motion.div>
  );
}
