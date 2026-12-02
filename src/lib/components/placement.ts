export type Placement = 'top' | 'bottom' | 'start' | 'end';

export interface AnchorRect {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface Viewport {
  width: number;
  height: number;
}

/**
 * Flip to the opposite side only when the preferred side overflows the
 * viewport. A side that fits stays put, even when the opposite side also fits.
 */
export function resolvePlacement(
  preferred: Placement,
  rect: AnchorRect,
  viewport: Viewport
): Placement {
  if (preferred === 'bottom' && rect.bottom > viewport.height) return 'top';
  if (preferred === 'top' && rect.top < 0) return 'bottom';
  if (preferred === 'end' && rect.right > viewport.width) return 'start';
  if (preferred === 'start' && rect.left < 0) return 'end';
  return preferred;
}
