import type Menu from '../types/menu';
import ALL_CATEGORIES from '../constants/all_categories';
import findProducts, { findColours, sizesByFit } from './find_products';
import { stockLines, wholeProducts, type ProductFilters, type StockLine } from './stock_lines';

/**
 * The cards of the sale screen. Inside a category every colour has its own card, with its sizes ready to tap. Across all
 * categories a product is one card, so a paint with 36 shades does not bury the taps; a colour that is typed ("407") still
 * comes straight up. The size that was typed comes first.
 */
export default function saleLines(menu: Pick<Menu, 'categories' | 'items'>, search: string, category: string, filters: ProductFilters) {
  const searched = findColours(menu, search, category);
  const named = new Set(searched.map((entry) => entry.product));
  const others = findProducts(menu, search, category).filter((product) => !named.has(product));
  const products = [...named, ...others];
  const lines: StockLine[] =
    category === ALL_CATEGORIES ? [...stockLines([...named], filters, searched), ...wholeProducts(others, filters)] : stockLines(products, filters, searched);
  if (!search.trim()) return { products, searched, lines };
  return {
    products,
    searched,
    lines: lines.map((line) => ({ ...line, sizes: sizesByFit({ ...line.product, sizes: line.sizes }, search) })),
  };
}
