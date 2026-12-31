import { expect, it } from 'vitest';
import colourGroup, { OTHER_COLOURS } from './colour_group';
import { WORDS } from './colour_shade';

it('has a group for every word that has a shade, so a coloured card is never under Other', () => {
  expect(Object.keys(WORDS).filter((word) => colourGroup(word) === OTHER_COLOURS)).toEqual([]);
  expect(colourGroup('403 Badami')).toBe('Brown');
  expect(colourGroup('447 Celestial')).toBe('Blue');
  expect(colourGroup('436 Classical')).toBe(OTHER_COLOURS);
});
