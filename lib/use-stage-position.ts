import type { RefObject } from "react";
import { useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Turns the scroll over a pinned stage into a position from 0 to `units`.
 * The spring smooths mouse wheel steps without hijacking the browser scroll.
 */
export function useStagePosition(track: RefObject<HTMLElement | null>, units: number) {
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.4,
    skipInitialAnimation: true,
  });
  return useTransform(progress, (value) => value * units);
}
