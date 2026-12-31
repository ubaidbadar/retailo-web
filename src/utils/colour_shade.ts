/** What the words in shade names look like. A guess for the eye, to find a colour faster; the maker's card decides. */
export const WORDS: Record<string, string> = {
  white: '#F7F6F1', ivory: '#F5EFDC', pearl: '#EFEAE0', lily: '#F6F4E8', cream: '#F6EBCB', almond: '#EBDCC3', milk: '#FAF6EA', snow: '#FBFCFC', cotton: '#F4F1EA', magnolia: '#F3E9DA', linen: '#EEE4D3', vanilla: '#F4E7C1',
  grey: '#9CA3AB', gray: '#9CA3AB', silver: '#C4C8CC', ash: '#B9BDBF', smoke: '#A9AEB1', slate: '#64707D', charcoal: '#41474D', stone: '#BDB4A3', cement: '#A8A7A2', steel: '#8A95A0', chrome: '#C9CED3', nickel: '#B8B5AC', graphite: '#4B4F54',
  black: '#1E1F22', ebony: '#2A2624', onyx: '#25272A',
  red: '#C62D2D', maroon: '#7A1F2B', crimson: '#A81C34', ruby: '#9B1B3B', cherry: '#A51E33', brick: '#A64B35', signal: '#CE2B2B', post: '#C22A2A', burgundy: '#6B1E31',
  pink: '#EFA9BC', rose: '#EDB9BF', salmon: '#F2A38C', peach: '#F7C9A8', coral: '#F08A72', blush: '#F0CBC5', carnation: '#F2A7B5', cameo: '#EFD3C0',
  orange: '#F0812B', apricot: '#F6B981', tangerine: '#F08A35', rust: '#A9502B', terracotta: '#C06A4B', sherbet: '#F8CDA6',
  yellow: '#F7D048', gold: '#D9A83A', golden: '#E0AF3F', mustard: '#D2A02B', lemon: '#F7E463', mango: '#F9B934', sun: '#F9CE4A', honey: '#E3AB45', ribbon: '#F7D048', corn: '#F3D06B', badami: '#E3C59C', wheat: '#E8D2A4',
  green: '#4C9A5B', olive: '#7D7F3A', lime: '#B7D34C', mint: '#BFE3CC', pista: '#C5DBA4', pistachio: '#C5DBA4', jade: '#4BA586', apple: '#A9CF6B', sea: '#7FBFB1', leaf: '#5E9E4B', forest: '#2F5E3F', emerald: '#1F8A5F', moss: '#7C8A4F', avocado: '#8A9A4E', parrot: '#5DB53E',
  blue: '#3F78C4', navy: '#23345E', turquoise: '#3FB8B4', sky: '#A9D3EE', ice: '#DCEBF0', aqua: '#8AD4D6', heaven: '#A5CBEA', celestial: '#BBD6EA', ocean: '#2F6E96', denim: '#4B6A8F', teal: '#227A7C', royal: '#2B4FA6', indigo: '#3A3D83',
  purple: '#7B4FA0', lilac: '#C9B2DC', lavender: '#CDC3E4', violet: '#7F5BA8', mauve: '#B796B5', plum: '#6E3A5F', jamun: '#4E2A54', orchid: '#C58AC0',
  brown: '#7A4E33', beige: '#E2D0B1', chocolate: '#55342A', coffee: '#6B4836', copper: '#B26E45', bronze: '#94703F', tan: '#C9A57A', sand: '#DCC6A0', camel: '#C19A62', walnut: '#68462F', teak: '#9A6B3E', biscuit: '#E3C79D', caramel: '#BE8447', mocha: '#84624C', khaki: '#B5A575', mushroom: '#C7B8A5', skin: '#EFCDB1',
  سفید: '#F7F6F1', کالا: '#1E1F22', سیاہ: '#1E1F22', سرمئی: '#9CA3AB', سرخ: '#C62D2D', لال: '#C62D2D', گلابی: '#EFA9BC', نارنجی: '#F0812B', پیلا: '#F7D048', زرد: '#F7D048', سبز: '#4C9A5B', ہرا: '#4C9A5B', نیلا: '#3F78C4', جامنی: '#7B4FA0', بھورا: '#7A4E33', براؤن: '#7A4E33',
};
/** Lighter or darker than the colour it stands before. */
const TONES: Record<string, [string, number]> = { light: ['#FFFFFF', 0.45], pale: ['#FFFFFF', 0.55], soft: ['#FFFFFF', 0.4], baby: ['#FFFFFF', 0.45], off: ['#E9DFC6', 0.35], dark: ['#000000', 0.35], deep: ['#000000', 0.25] };

const INK = '#0F172A';
const PAPER = '#FFFFFF';

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
/** `amount` of `other` in `base`. */
const mix = (base: string, other: string, amount: number) => {
  const to = channels(other);
  return `#${channels(base).map((value, index) => Math.round(value + (to[index]! - value) * amount).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
};
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((value) => value / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
};

export interface Shade {
  /** The colour itself. */
  backgroundColor: string;
  /** What reads best on it: near-black or white. */
  color: string;
}

/**
 * The shade a colour's name speaks of, ready as a style. The last word that names a colour is the noun, those before it
 * tint it: "Lavender White" is a white with a little lavender. A name that says none ("Classical") has no shade.
 */
export default function colourShade(name = ''): Shade | undefined {
  const words = name.toLowerCase().split(/[\s\d,./()-]+/).filter(Boolean);
  const named = words.filter((word) => Object.hasOwn(WORDS, word));
  const noun = named.at(-1);
  if (!noun) return undefined;
  let backgroundColor = WORDS[noun]!;
  for (const word of named.slice(0, -1)) backgroundColor = mix(backgroundColor, WORDS[word]!, 0.3);
  for (const word of words) if (Object.hasOwn(TONES, word)) backgroundColor = mix(backgroundColor, ...TONES[word]!);
  return { backgroundColor, color: contrast(backgroundColor, INK) >= contrast(backgroundColor, PAPER) ? INK : PAPER };
}
