import type MenuItem from '../types/menu_item';
import { hasColours } from './colours';

/**
 * What the products of a category already say for one of its filters, to pick from while typing: "Quarter" typed once is
 * not "Qtr" the next time. Companies are offered from every category.
 */
export default function knownValues(items: MenuItem[], categoryId: string, key: string) {
  const values = items.flatMap((item): (string | undefined)[] => {
    if (key === 'company') return [item.brand];
    if (item.categoryId !== categoryId) return [];
    if (key === 'size') return item.sizes.map((size) => (hasColours(item) ? size.pack : size.name));
    return [item.details?.find((entry) => entry.key === key)?.value];
  });
  const seen = new Map<string, string>();
  for (const value of values) if (value && !seen.has(value.toLowerCase())) seen.set(value.toLowerCase(), value);
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}
