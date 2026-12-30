import { Package } from 'lucide-react';
import Photo from '../../components/photo';
import useCan from '../../hooks/useCan';
import type MenuCategory from '../../types/menu_category';
import type MenuItem from '../../types/menu_item';
import type MenuSize from '../../types/menu_size';
import Badge from '../../ui/badge';
import Drawer from '../../ui/drawer/modal';
import { colourName } from '@shared/size_name';
import { hasColours, sizesLabel } from '../../utils/colours';
import formatQty from '../../utils/format_qty';
import needsCost from '../../utils/needs_cost';
import priceRange from '../../utils/price_range';
import stockState, { sizeState } from '../../utils/stock_state';
import ProductDetails from './product_details';

interface ProductRowProps {
  product: MenuItem;
  categories: MenuCategory[];
  onSaved: (product: MenuItem) => void;
  onDeleted: (id: string) => void;
}

/** "407 Large": short enough for a badge. */
const lowName = (size: MenuSize) => [size.code || colourName(size), size.pack].filter(Boolean).join(' ') || size.name;

/** One product in the list: name, category, price and what is on the shelf. A tap opens it. */
export default function ProductRow({ product, categories, onSaved, onDeleted }: ProductRowProps) {
  const seesCost = useCan('menu:cost');
  const state = stockState(product);
  const stock = product.sizes.reduce((sum, size) => sum + size.stock, 0);
  // Of several sizes the total says little when only one ran out: name it, or count them.
  const short = product.sizes.filter((size) => size.minStock > 0 && sizeState(size) !== 'ok');
  const low = product.sizes.length > 1 ? (short.length === 1 ? `${lowName(short[0]!)} low` : `${short.length} ${hasColours(product) ? 'colours' : 'sizes'} low`) : `Low · ${formatQty(stock, product.unit)}`;
  const details = [product.brand, categories.find((entry) => entry._id === product.categoryId)?.name, sizesLabel(product)].filter(Boolean).join(' · ');

  return (
    <Drawer
      title={product.name}
      component={({ open }) => (
        <button type="button" onClick={open} className={`flex h-18 w-full cursor-pointer items-center gap-3 rounded-card px-3 text-start shadow-card -outline-offset-2 hover:bg-sunken ${product.hidden ? 'bg-sunken' : 'bg-surface'}`}>
          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-small bg-sunken">
            {product.photo ? <Photo src={product.photo} sizes={product.photoSizes} shownAt="48px" className="size-full object-cover" /> : <Package size={20} className="text-subtle" aria-hidden="true" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium text-ink"><bdi>{product.name}</bdi></span>
            <span className="block truncate text-sm text-muted">{details}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-sm font-semibold tabular-nums text-ink">{priceRange(product.sizes)}</span>
            {product.hidden ? (
              <Badge variant="neutral">Not sold</Badge>
            ) : seesCost && needsCost(product) ? (
              <Badge variant="warning">Needs cost</Badge>
            ) : (
              <Badge variant={state === 'out' ? 'error' : state === 'low' ? 'warning' : 'neutral'}>{state === 'low' ? low : formatQty(stock, product.unit)}</Badge>
            )}
          </span>
        </button>
      )}
    >
      <ProductDetails product={product} categories={categories} onSaved={onSaved} onDeleted={onDeleted} />
    </Drawer>
  );
}
