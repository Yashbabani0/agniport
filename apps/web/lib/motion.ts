import type { Transition, Variants } from "motion/react";

export const ease = [0.22, 1, 0.36, 1] as const;
export const duration = { fast: 0.18, base: 0.32, slow: 0.6 } as const;
export const transition: Transition = { duration: duration.base, ease };

export const reveal: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: duration.slow, ease } },
};

export const popover: Variants = {
  hidden: { opacity: 0, y: -6, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: duration.fast, ease } },
};

export const listStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};

export const listItem: Variants = {
  hidden: { opacity: 0, x: 12 },
  visible: { opacity: 1, x: 0, transition },
};
