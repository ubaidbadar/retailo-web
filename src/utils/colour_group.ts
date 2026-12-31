/** Everyday words in shade names, under the colour a shopkeeper would look for. */
const WORDS: Record<string, string> = {
  White: 'white ivory pearl lily cream almond milk snow cotton magnolia linen vanilla سفید',
  Grey: 'grey gray silver ash smoke slate charcoal stone cement steel nickel graphite سرمئی',
  Black: 'black ebony onyx کالا سیاہ',
  Red: 'red maroon crimson ruby cherry brick signal post burgundy سرخ لال',
  Pink: 'pink rose salmon peach coral blush carnation cameo گلابی',
  Orange: 'orange apricot tangerine rust terracotta sherbet نارنجی',
  Yellow: 'yellow gold golden mustard lemon mango sun honey ribbon corn wheat پیلا زرد',
  Green: 'green olive lime mint pista pistachio jade apple sea leaf forest emerald moss avocado parrot سبز ہرا',
  Blue: 'blue navy turquoise sky ice aqua heaven celestial ocean denim teal royal indigo نیلا',
  Purple: 'purple lilac lavender violet mauve plum jamun orchid جامنی',
  Brown: 'brown beige chocolate coffee copper bronze tan sand camel walnut teak biscuit caramel mocha khaki mushroom skin badami بھورا براؤن',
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
