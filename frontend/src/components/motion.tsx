"use client";

import { useEffect } from "react";
import {
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Variants,
} from "motion/react";

/** Easing shared by every entrance so motion feels like one system. */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** Respects the OS "reduce motion" setting: transforms are dropped, fades stay. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Single element that fades up once when it scrolls into view. */
export const revealOnView = (delay = 0, y = 24) =>
  ({
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.6, ease: EASE, delay },
  }) as const;

/** Parent that staggers `rise` children; use with `initial="hidden"`. */
export const group = (stagger = 0.1, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

export const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

/** Props for a group that plays when it scrolls into view. */
export const groupOnView = (stagger = 0.1) =>
  ({
    variants: group(stagger),
    initial: "hidden",
    whileInView: "show",
    viewport: { once: true, amount: 0.15 },
  }) as const;

/** Props for a group that plays on mount (above the fold). */
export const groupOnMount = (stagger = 0.09, delay = 0.05) =>
  ({
    variants: group(stagger, delay),
    initial: "hidden",
    animate: "show",
  }) as const;

/** Element that slides in horizontally once when it scrolls into view. */
export const slideOnView = (x: number, delay = 0) =>
  ({
    initial: { opacity: 0, x },
    whileInView: { opacity: 1, x: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.7, ease: EASE, delay },
  }) as const;

/** Number that eases to its new value whenever `value` changes. */
export function Counter({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => Math.round(v).toString());
  useEffect(() => {
    const controls = animate(mv, value, {
      duration: reduce ? 0 : 0.6,
      ease: EASE,
    });
    return () => controls.stop();
  }, [value, mv, reduce]);
  return <motion.span>{text}</motion.span>;
}
