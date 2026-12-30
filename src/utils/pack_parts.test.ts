import { describe, expect, it } from 'vitest';
import packParts from './pack_parts';

describe('packParts', () => {
  it('puts the measure apart from the name', () => {
    expect(packParts('Quarter 0.91 Ltr')).toEqual({ name: 'Quarter', measure: '0.91 Ltr' });
    expect(packParts('Drum (14.56 Ltr)')).toEqual({ name: 'Drum', measure: '14.56 Ltr' });
  });

  it('leaves a name of one part as it is', () => {
    expect(packParts('Large')).toEqual({ name: 'Large', measure: '' });
    expect(packParts('3/4 inch')).toEqual({ name: '3/4 inch', measure: '' });
    expect(packParts('')).toEqual({ name: '', measure: '' });
  });
});
