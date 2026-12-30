import { describe, expect, it } from 'vitest';
import colourShade from './colour_shade';

const rgb = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as [number, number, number];
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((value) => value / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe('colourShade', () => {
  it('takes the last colour word and tints it with the ones before', () => {
    const [r, , b] = rgb(colourShade('407 Mango Yellow')!.backgroundColor);
    expect(r).toBeGreaterThan(b);
    expect(colourShade('431 Lavender White')!.backgroundColor).not.toBe(colourShade('Off White')!.backgroundColor);
    expect(luminance(colourShade('431 Lavender White')!.backgroundColor)).toBeGreaterThan(0.7);
  });

  it('knows no shade for a name that says none', () => {
    expect(colourShade('436 Classical')).toBeUndefined();
    expect(colourShade('401')).toBeUndefined();
    expect(colourShade('constructor')).toBeUndefined();
    expect(colourShade(undefined)).toBeUndefined();
  });

  it('keeps the text readable on every shade', () => {
    for (const name of ['Off White', 'Black', 'Tile Red', 'Signal Red', 'Jade', 'Slate', 'Silver', 'Orange', 'Royal Blue', 'Blue', 'Green', 'Teal', 'Coffee', 'Copper', 'Mauve', 'Rust', 'Terracotta', 'Bronze', 'Olive', 'Steel', 'Violet', 'Dark Green', 'Light Blue']) {
      const { backgroundColor, color } = colourShade(name)!;
      const [light, dark] = [luminance(backgroundColor), luminance(color)].sort((a, b) => b - a) as [number, number];
      expect((light + 0.05) / (dark + 0.05), name).toBeGreaterThanOrEqual(4.2);
    }
  });
});
