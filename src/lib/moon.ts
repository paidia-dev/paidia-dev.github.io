/**
 * The lit part of the moon as an SVG path, on a disc of radius 48 about 0 0, so many nights after
 * the new moon, as it is seen from the north. One edge is the disc's own, the other the line between day
 * and night on it, which is half an ellipse.
 */
export function litMoon(night: number): string {
  const phase = (night / 29.5) % 1;
  const width = 48 * Math.cos(2 * Math.PI * phase);
  const growing = phase < 0.5;
  const back = growing === width > 0 ? 0 : 1;
  return `M0-48A48 48 0 0 ${growing ? 1 : 0} 0 48A${Math.abs(width).toFixed(2)} 48 0 0 ${back} 0-48Z`;
}
