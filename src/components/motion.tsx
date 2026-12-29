"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Quem pede menos movimento no sistema vê os estados finais, sem percurso. */
export function Motion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
