import { Package } from 'lucide-react';
import EmptyState from '../../../components/empty_state';
import useCan from '../../../hooks/useCan';
import type CartItem from '../../../types/cart_item';
import type Menu from '../../../types/menu';
import type { StockLine } from '../../../utils/stock_lines';
import ProductCard from './product_card';
import QuickAdd from './quick_add';

interface ProductGridProps {
  menu: Menu;
  search: string;
  /** The cards that fit. */
  found: StockLine[];
  /** A filter is on, which may be why nothing fits. */
  filtered: boolean;
  lines: CartItem[];
  onAdd: (item: CartItem) => void;
}

/** A shop can have thousands of products; nobody scrolls past the first hundred, they type. */
const SHOWN = 100;

/** A card for each product or colour that fits, and a way to add one that is not there. */
export default function ProductGrid({ menu, search, found, filtered, lines, onAdd }: ProductGridProps) {
  const canQuickAdd = useCan('menu:quick_add');
  const quickAdd = canQuickAdd && search ? <QuickAdd key={search} search={search} quiet={found.length > 0} onAdd={onAdd} /> : null;

  return (
    <>
      {!menu.items.length && !search ? (
        <EmptyState icon={Package} title="No products yet" text="Type a product's name above to add it to this bill, or enter your products on the Products page." />
      ) : !found.length ? (
        <EmptyState icon={Package} title="Nothing found" text={quickAdd ? 'Try fewer words. If the shop has it, add it now and finish the details later.' : filtered ? 'Take a filter off to see more.' : 'Try fewer words or another category.'}>
          {quickAdd}
        </EmptyState>
      ) : (
        <>
          <ul aria-label="Products" className="grid grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] gap-3">
            {found.slice(0, SHOWN).map((line) => (
              <ProductCard key={line._id} line={line} category={menu.categories.find((entry) => entry._id === line.product.categoryId)} search={search} lines={lines.filter((entry) => entry.itemId === line.product._id && line.sizes.some((size) => size._id === entry.sizeId))} onAdd={onAdd} />
            ))}
          </ul>
          {found.length > SHOWN && <p className="text-center text-sm text-muted">Showing {SHOWN} of {found.length}. Type a name or size to find the rest.</p>}
          {quickAdd && <div className="flex justify-center">{quickAdd}</div>}
        </>
      )}
    </>
  );
}
