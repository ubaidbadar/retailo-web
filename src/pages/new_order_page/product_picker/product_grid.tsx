import { Package } from 'lucide-react';
import CategoryFilters from '../../../components/category_filters';
import EmptyState from '../../../components/empty_state';
import useCan from '../../../hooks/useCan';
import type CartItem from '../../../types/cart_item';
import type Menu from '../../../types/menu';
import Button from '../../../ui/button';
import saleLines from '../../../utils/sale_lines';
import type { ProductFilters } from '../../../utils/stock_lines';
import ProductCard from './product_card';
import QuickAdd from './quick_add';

interface ProductGridProps {
  menu: Menu;
  search: string;
  category: string;
  filters: ProductFilters;
  onFilters: (filters: ProductFilters) => void;
  lines: CartItem[];
  onAdd: (item: CartItem) => void;
}

/** A shop can have thousands of products; nobody scrolls past the first hundred, they type. */
const SHOWN = 100;

/** The category's filters, a card for each product or colour that fits, and a way to add one that is not there. */
export default function ProductGrid({ menu, search, category, filters, onFilters, lines, onAdd }: ProductGridProps) {
  const canQuickAdd = useCan('menu:quick_add');
  const chosen = menu.categories.find((entry) => entry._id === category);
  const { products, searched, lines: found } = saleLines(menu, search, category, filters);
  const anyTicked = Object.keys(filters).length > 0;
  const count = `${found.length} ${found.length === 1 ? 'item' : 'items'}`;
  const change = (key: string, values: string[]) => {
    const { [key]: _, ...rest } = filters;
    onFilters(values.length ? { ...rest, [key]: values } : rest);
  };
  const quickAdd = canQuickAdd && search ? <QuickAdd key={search} search={search} onAdd={onAdd} /> : null;

  return (
    <>
      {chosen && <CategoryFilters category={chosen} products={products} searched={searched} filters={filters} onChange={change} result={`Show ${count}`} />}
      {(found.length > 0 || anyTicked) && (
        <div className="flex min-h-8 items-center justify-between gap-3 text-sm text-muted">
          <p role="status">{found.length ? `${count}. Tap a size to add it.` : count}</p>
          {anyTicked && <Button type="button" variant="ghost" size="sm" onClick={() => onFilters({})}>Clear filters</Button>}
        </div>
      )}
      {!found.length ? (
        <EmptyState icon={Package} title="Nothing found" text={quickAdd ? 'Try fewer words. If the shop has it, add it now and finish the details later.' : anyTicked ? 'Take a filter off to see more.' : 'Try fewer words or another category.'}>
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
