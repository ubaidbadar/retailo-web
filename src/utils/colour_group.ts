/** Everyday words in shade names, under the colour a shopkeeper would look for. */
const WORDS: Record<string, string> = {
  White: 'white ivory pearl lily cream almond سفید',
  Grey: 'grey gray silver ash smoke سرمئی',
  Black: 'black کالا سیاہ',
  Red: 'red maroon crimson سرخ لال',
  Pink: 'pink rose salmon peach گلابی',
  Orange: 'orange نارنجی',
  Yellow: 'yellow gold golden mustard lemon پیلا زرد',
  Green: 'green olive lime mint سبز ہرا',
  Blue: 'blue navy turquoise نیلا',
  Purple: 'purple lilac lavender violet mauve جامنی',
  Brown: 'brown beige chocolate coffee copper bronze بھورا براؤن',
  Chrome: 'chrome کروم',
};
const GROUPS = new Map(Object.entries(WORDS).flatMap(([group, words]) => words.split(' ').map((word) => [word, group] as const)));

export const OTHER_COLOURS = 'Other';

/**
 * The colour a shade is found under: "Tile Red" is Red. The last word that names one decides, because that is the noun:
 * "Lavender White" is a white and "Rose Gold" a gold. A name that says none ("Cockleshel") is under Other.
 */
export default function colourGroup(name: string) {
  const words = name.toLowerCase().split(/[\s\d,./()-]+/);
  return words.map((word) => GROUPS.get(word)).filter(Boolean).at(-1) ?? OTHER_COLOURS;
}
