import { Package } from 'lucide-react';
import EmptyState from '../../../components/empty_state';
import useBreakpoint from '../../../hooks/useBreakpoint';
import useCan from '../../../hooks/useCan';
import type CartItem from '../../../types/cart_item';
import type Menu from '../../../types/menu';
import findProducts, { findColours } from '../../../utils/find_products';
import QuickAdd from './quick_add';
import ProductTile from './product_tile';

interface ProductGridProps {
  menu: Menu;
  search: string;
  category: string;
  lines: CartItem[];
  onAdd: (item: CartItem) => void;
}

/** A shop can have thousands of products; nobody scrolls past the first hundred, they type. */
const SHOWN = 100;

/** The products as a list on phones and tiles on wider screens, and a way to add one that is not there. */
export default function ProductGrid({ menu, search, category, lines, onAdd }: ProductGridProps) {
  const { lg: wide } = useBreakpoint();
  const canQuickAdd = useCan('menu:quick_add');
  const colours = findColours(menu, search, category);
  // A product whose colours are listed one by one is not listed again.
  const found = [
    ...colours,
    ...findProducts(menu, search, category).filter((product) => !colours.some((entry) => entry.product === product)).map((product) => ({ product, colour: undefined })),
  ];
  const quickAdd = canQuickAdd && search ? <QuickAdd key={search} search={search} onAdd={onAdd} /> : null;

  if (!found.length) {
    return (
      <EmptyState icon={Package} title="Nothing found" text={quickAdd ? 'Try fewer words. If the shop has it, add it now and finish the details later.' : 'Try fewer words or another category.'}>
        {quickAdd}
      </EmptyState>
    );
  }

  return (
    <>
      <ul aria-label="Products" className={wide ? 'grid grid-cols-[repeat(auto-fill,minmax(11.5rem,1fr))] gap-3' : 'divide-y divide-border overflow-hidden rounded-card bg-surface shadow-card'}>
        {found.slice(0, SHOWN).map(({ product, colour }) => (
          <ProductTile
            key={product._id + (colour?.key ?? '')}
            product={product}
            colour={colour}
            search={search}
            wide={wide}
            lines={lines.filter((line) => line.itemId === product._id && (!colour || colour.sizes.some((size) => size._id === line.sizeId)))}
            onAdd={onAdd}
          />
        ))}
      </ul>
      {found.length > SHOWN && <p className="text-center text-sm text-muted">Showing {SHOWN} of {found.length}. Type a name or size to find the rest.</p>}
      {quickAdd && <div className="flex justify-center">{quickAdd}</div>}
    </>
  );
}
