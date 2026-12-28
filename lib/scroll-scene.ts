/**
 * Timeline of the home scroll experience, measured in scenes instead of pixels.
 * Scene 0 is the hero and scene N is the Nth project. Position 3.2 means
 * "project 3 is on screen, 20% into its stretch of scroll".
 */

/** Share of each stretch where the image holds before blending into the next one. */
const HOLD = 0.55;
/** Extra stretch after the last project, so it can be read before the page moves on. */
const TAIL = 0.5;

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

export function totalUnits(projectCount: number) {
  return projectCount + TAIL;
}

export function sceneAt(position: number, projectCount: number) {
  const from = Math.min(Math.max(Math.floor(position), 0), projectCount);
  const blend = from === projectCount ? 0 : clamp((position - from - HOLD) / (1 - HOLD));
  return { from, to: blend > 0 ? from + 1 : from, blend };
}

/** Slow push forward that never stops while scrolling, so the image always answers. */
export function sceneZoom(scene: number, position: number) {
  const distance = position - scene;
  return scene === 0 ? 1 + 0.22 * Math.max(distance, 0) : 1 + 0.12 * Math.max(distance + 0.45, 0);
}

/** Text fades out before the next one fades in: two texts never overlap. */
export function panelOpacity(scene: number, position: number) {
  const distance = position - scene;
  if (scene === 0) return 1 - clamp((distance - 0.08) / 0.42);
  return distance < 0 ? clamp(1 + distance / 0.2) : 1 - clamp((distance - 0.5) / 0.2);
}
