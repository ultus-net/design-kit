// Shared by scripts/check-contrast.mjs and src/lib/count-claims.test.ts.
// Keeping the pair list in one module stops the printed total and the
// hand-maintained claim sites from deriving the count two different ways.

export const MODES = ['light', 'dark'];

export const themePairs = [
  ['text', 'page', 4.5],
  ['text', 'raised', 4.5],
  ['text', 'sunken', 4.5],
  ['text-muted', 'page', 4.5],
  ['text-muted', 'raised', 4.5],
  ['link', 'page', 4.5],
  ['on-accent', 'accent', 4.5],
  ['on-accent', 'accent-hover', 4.5],
  ['on-danger', 'danger', 4.5],
  ['chrome-text', 'chrome', 4.5],
  ['accent-strong', 'page', 3],
  ['border', 'page', 3],
  ['border', 'raised', 3],
  ['border', 'sunken', 3],
  ['focus', 'page', 3],
  ['text', 'accent-tint', 4.5],
  ['success', 'page', 4.5],
  ['success', 'raised', 4.5],
  ['success', 'success-tint', 4.5],
  ['warning', 'page', 4.5],
  ['warning', 'raised', 4.5],
  ['warning', 'warning-tint', 4.5],
  ['danger', 'page', 4.5],
  ['danger', 'raised', 4.5],
  ['danger', 'danger-tint', 4.5],
  ['info', 'page', 4.5],
  ['info', 'raised', 4.5],
  ['info', 'info-tint', 4.5],
  ['review', 'page', 4.5],
  ['review', 'raised', 4.5],
  ['review', 'review-tint', 4.5]
];

export const contrastPairs = (tokens) => {
  const pairs = [];
  const missing = [];
  for (const [id, profile] of Object.entries(tokens.profiles ?? {})) {
    for (const mode of MODES) {
      const values = profile.modes?.[mode]?.tokens ?? {};
      for (const [foreground, background, minimum] of themePairs) {
        const foregroundValue = values[foreground]?.value;
        const backgroundValue = values[background]?.value;
        if (!foregroundValue || !backgroundValue) {
          missing.push(`${id} ${mode}: missing ${foreground} or ${background}`);
          continue;
        }
        pairs.push({
          profile: id,
          mode,
          foreground,
          background,
          minimum,
          foregroundValue,
          backgroundValue
        });
      }
    }
  }
  return { pairs, missing };
};

export const pairCounts = (tokens) => {
  const { pairs } = contrastPairs(tokens);
  const profiles = Object.keys(tokens.profiles ?? {}).length;
  return {
    total: pairs.length,
    perMode: pairs.length / (MODES.length * profiles),
    text: themePairs.filter(([, , minimum]) => minimum === 4.5).length,
    structural: themePairs.filter(([, , minimum]) => minimum === 3).length
  };
};
