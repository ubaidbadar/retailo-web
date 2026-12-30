import { Package, Plus } from 'lucide-react';
import { useState } from 'react';
import type Menu from '../types/menu';
import type MenuItem from '../types/menu_item';
import type MenuSize from '../types/menu_size';
import SearchMenu from '../ui/search_menu';
import ALL_CATEGORIES from '../constants/all_categories';
import findProducts, { findBarcode, findColours, inOrder, sizesByFit } from '../utils/find_products';
import formatQty from '../utils/format_qty';

interface Match {
  product: MenuItem;
  size: MenuSize;
}

const MOST = 12;

interface ProductSearchProps {
  menu: Menu;
  onPick: (product: MenuItem, size: MenuSize) => void;
  /** Offers to add what was typed as a new product. */
  onAddNew?: (search: string) => void;
}

/** Finds one size of a product by its name, size, brand or barcode, for entering purchases. */
export default function ProductSearch({ menu, onPick, onAddNew }: ProductSearchProps) {
  const [search, setSearch] = useState('');
  const items = menu.items.filter((item) => !item.newItem);
  const scanned = findBarcode(items, search);
  const colours = findColours({ ...menu, items }, search, ALL_CATEGORIES);
  const { others } = inOrder(colours, search.trim() ? findProducts({ ...menu, items }, search, ALL_CATEGORIES) : []);
  const inColour = (inside: boolean) => colours.filter((entry) => Boolean(entry.inside) === inside).map(({ product, colour }) => ({ ...product, sizes: colour.sizes }));
  // Sizes that have more of the typed words come first within their product.
  const matches: Match[] = scanned
    ? [scanned]
    : [...inColour(false), ...others, ...inColour(true)].flatMap((product) => sizesByFit(product, search).map((size) => ({ product, size }))).slice(0, MOST);

  return (
    <SearchMenu
      value={search}
      onChange={setSearch}
      items={search.trim() ? matches : undefined}
      getKey={(match) => match.size._id}
      renderItem={({ product, size }) => (
        <>
          <Package size={16} aria-hidden="true" className="shrink-0 text-subtle" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm text-ink"><bdi>{product.name}</bdi></span>
            <span className="block truncate text-xs text-muted">{[size.name, product.brand].filter(Boolean).join(' · ')}</span>
          </span>
          <span className="shrink-0 text-xs tabular-nums text-muted">{formatQty(size.stock, product.unit)}</span>
        </>
      )}
      onPick={({ product, size }) => {
        onPick(product, size);
        setSearch('');
      }}
      action={onAddNew && !scanned ? { icon: Plus, label: `Add “${search.trim()}” as a new product`, onSelect: () => onAddNew(search.trim()) } : undefined}
      empty="No product found"
      label="Find a product"
      placeholder="Search or scan a product"
    />
  );
}
