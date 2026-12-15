import { describe, expect, it } from 'vitest';
import componentsPage from '../routes/components/+page.svelte?raw';
import coloursPage from '../routes/colours/+page.svelte?raw';
import guidelinesPage from '../routes/guidelines/+page.svelte?raw';
import homePage from '../routes/+page.svelte?raw';
import readme from '../../README.md?raw';
import tokensSource from './tokens/tokens.json?raw';
import indexSource from './index.ts?raw';
import { MODES, pairCounts, themePairs } from '../../scripts/contrast-pairs.mjs';

const COMPONENT_EXPORT = /^export \{ default as \w+ \} from '\.\/components\/[^']+\.svelte';$/gm;

export function exportedComponentCount(source: string): number {
  return source.match(COMPONENT_EXPORT)?.length ?? 0;
}

const TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};
const SMALL: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

export function claimsIn(text: string): number[] {
  const normalised = text.replace(/[-\u2010-\u2015]/g, ' ').replace(/\s+/g, ' ');
  const re = /\b([a-z]+)(?:\s+([a-z]+))?\s+Svelte 5 components\b/gi;
  const out: number[] = [];
  for (const m of normalised.matchAll(re)) {
    const tens = TENS[m[1].toLowerCase()];
    if (tens === undefined) continue;
    const ones = m[2] ? SMALL[m[2].toLowerCase()] : 0;
    if (m[2] && ones === undefined) continue;
    out.push(tens + (ones ?? 0));
  }
  return out;
}

const TOTAL_PAIR_CLAIM = /\b(\d+)\s+(?:colour\s+)?pairs\b(?!\s+per\s+mode)/gi;
const PER_MODE_PAIR_CLAIM = /\b(\d+)\s+pairs per mode\b/gi;
const TEXT_PAIR_CLAIM = /\b(\d+)\s+text pairs at 4\.5:1\b/gi;
const STRUCTURAL_PAIR_CLAIM = /\b(\d+)\s+structural pairs at 3:1\b/gi;

const pairInts = (text: string, pattern: RegExp): number[] =>
  [...text.matchAll(pattern)].map((match) => Number(match[1]));

export function pairClaimsIn(text: string) {
  return {
    total: pairInts(text, TOTAL_PAIR_CLAIM),
    perMode: pairInts(text, PER_MODE_PAIR_CLAIM),
    text: pairInts(text, TEXT_PAIR_CLAIM),
    structural: pairInts(text, STRUCTURAL_PAIR_CLAIM),
  };
}

describe('count claims', () => {
  it('derives the exported component count from index.ts', () => {
    const count = exportedComponentCount(indexSource);
    expect(count).toBeGreaterThan(20);

    expect(
      exportedComponentCount(
        "export { default as Component } from './components/Component.svelte';\nexport type Token = string;"
      )
    ).toBe(1);

    expect(
      exportedComponentCount(
        "export { default as Field } from './components/forms/Field.svelte';"
      )
    ).toBe(1);
  });

  it('finds all five hand-maintained claim sites', () => {
    expect(claimsIn(readme)).toHaveLength(2);
    expect(claimsIn(homePage)).toHaveLength(2);
    expect(claimsIn(componentsPage)).toHaveLength(1);
    expect([...claimsIn(readme), ...claimsIn(homePage), ...claimsIn(componentsPage)]).toHaveLength(5);
  });

  it('every claim equals the derived count', () => {
    const count = exportedComponentCount(indexSource);
    for (const [file, text] of [
      ['README.md', readme],
      ['src/routes/+page.svelte', homePage],
      ['src/routes/components/+page.svelte', componentsPage],
    ] as const) {
      const claims = claimsIn(text);
      expect(claims.length, file).toBeGreaterThan(0);
      for (const claim of claims) expect(claim, file).toBe(count);
    }
  });

  it('word parser maps the two neighbouring counts and rejects a bare small word', () => {
    expect(claimsIn('Twenty-two Svelte 5 components')).toEqual([22]);
    expect(claimsIn('twenty-three Svelte 5 components')).toEqual([23]);
    expect(claimsIn('Twenty-Three Svelte 5 components')).toEqual([23]);
    expect(claimsIn('Twenty  three Svelte 5 components')).toEqual([23]);
    expect(claimsIn('Twenty\u2013three Svelte 5 components')).toEqual([23]);
    expect(claimsIn('three Svelte 5 components')).toEqual([]);
  });

  it('derives the contrast-pair counts and separates a total from a per-mode or split claim', () => {
    const tokens = JSON.parse(tokensSource);
    const profileIds = Object.keys(tokens.profiles);
    const counts = pairCounts(tokens);

    expect(counts.total).toBe(counts.perMode * MODES.length * profileIds.length);
    expect(counts.text + counts.structural).toBe(counts.perMode);

    const oneProfile = { profiles: { only: tokens.profiles[profileIds[0]] } };
    expect(pairCounts(oneProfile).perMode).toBe(themePairs.length);
    expect(pairCounts(oneProfile).total).toBe(themePairs.length * MODES.length);

    expect(
      pairClaimsIn(
        'asserts 186 colour pairs and 31 pairs per mode: 26 text pairs at 4.5:1 and 5 structural pairs at 3:1'
      )
    ).toEqual({ total: [186], perMode: [31], text: [26], structural: [5] });
    expect(pairClaimsIn('186 colour pairs')).toEqual({
      total: [186],
      perMode: [],
      text: [],
      structural: [],
    });
    expect(pairClaimsIn('31 pairs per mode')).toEqual({
      total: [],
      perMode: [31],
      text: [],
      structural: [],
    });
  });

  it('finds every contrast-pair claim site', () => {
    const readmeClaims = pairClaimsIn(readme);
    expect(readmeClaims.total).toHaveLength(2);
    expect(readmeClaims.perMode).toHaveLength(1);

    expect(pairClaimsIn(homePage).total).toHaveLength(2);
    expect(pairClaimsIn(coloursPage).total).toHaveLength(1);

    const guidelinesClaims = pairClaimsIn(guidelinesPage);
    expect(guidelinesClaims.total).toHaveLength(2);
    expect(guidelinesClaims.perMode).toHaveLength(1);
    expect(guidelinesClaims.text).toHaveLength(1);
    expect(guidelinesClaims.structural).toHaveLength(1);
  });

  it('every contrast-pair claim equals the derived count', () => {
    const counts = pairCounts(JSON.parse(tokensSource));
    const seen = { total: 0, perMode: 0, text: 0, structural: 0 };

    for (const [file, text] of [
      ['README.md', readme],
      ['src/routes/+page.svelte', homePage],
      ['src/routes/colours/+page.svelte', coloursPage],
      ['src/routes/guidelines/+page.svelte', guidelinesPage],
    ] as const) {
      const claims = pairClaimsIn(text);
      seen.total += claims.total.length;
      seen.perMode += claims.perMode.length;
      seen.text += claims.text.length;
      seen.structural += claims.structural.length;
      for (const claim of claims.total) expect(claim, `${file} total`).toBe(counts.total);
      for (const claim of claims.perMode) expect(claim, `${file} per mode`).toBe(counts.perMode);
      for (const claim of claims.text) expect(claim, `${file} text`).toBe(counts.text);
      for (const claim of claims.structural) expect(claim, `${file} structural`).toBe(counts.structural);
    }

    // The equality loop cannot pass vacuously if a parser stops finding a shape.
    expect(seen).toEqual({ total: 7, perMode: 2, text: 1, structural: 1 });
  });
});
