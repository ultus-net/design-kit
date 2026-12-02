import { describe, expect, it } from 'vitest';
import { resolvePlacement } from './placement';

const viewport = { width: 1024, height: 768 };
const inside = { top: 100, right: 300, bottom: 200, left: 100 };

describe('resolvePlacement', () => {
  it('keeps a side that fits', () => {
    expect(resolvePlacement('bottom', inside, viewport)).toBe('bottom');
    expect(resolvePlacement('top', inside, viewport)).toBe('top');
    expect(resolvePlacement('start', inside, viewport)).toBe('start');
    expect(resolvePlacement('end', inside, viewport)).toBe('end');
  });

  it('flips bottom to top when the lower edge overflows', () => {
    expect(resolvePlacement('bottom', { ...inside, bottom: 900 }, viewport)).toBe('top');
  });

  it('flips top to bottom when the upper edge overflows', () => {
    expect(resolvePlacement('top', { ...inside, top: -10 }, viewport)).toBe('bottom');
  });

  it('flips end to start and start to end on horizontal overflow', () => {
    expect(resolvePlacement('end', { ...inside, right: 1100 }, viewport)).toBe('start');
    expect(resolvePlacement('start', { ...inside, left: -10 }, viewport)).toBe('end');
  });
});
