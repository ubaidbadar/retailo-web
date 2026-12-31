import productTitle from '@shared/product_title';
import { colourName } from '@shared/size_name';
import Photo from '../../components/photo';
import type MenuCategory from '../../types/menu_category';
import type MenuItem from '../../types/menu_item';
import type MenuSize from '../../types/menu_size';
import Drawer from '../../ui/drawer/modal';
import Swatch from '../../ui/swatch';
import { ownValues } from '../../utils/category_filters';
import { coloursOf, hasColours, packsOf, sizesLabel } from '../../utils/colours';
import formatQty from '../../utils/format_qty';
import priceRange from '../../utils/price_range';
import { sizesInStock, type StockLine } from '../../utils/stock_lines';
import stockState, { sizeState } from '../../utils/stock_state';
import ProductDetails from './product_details';

interface ProductRowProps {
  line: StockLine;
  categories: MenuCategory[];
  wide: boolean;
  /** Nothing in the shop is counted yet: a zero on every row would say nothing. */
  uncounted: boolean;
  onSaved: (product: MenuItem) => void;
  onDeleted: (id: string) => void;
}

/** Every row is this high, for the virtual list: a name of two lines, what it is, and its price, which has a column of its own on a computer. */
export const rowHeight = (wide: boolean) => (wide ? 76 : 100);

/** "407 Large": short enough for its corner. */
const shortName = (size: MenuSize) => [size.code || colourName(size), size.pack].filter(Boolean).join(' ') || size.name;

/** A product of many colours in several sizes, shown whole. */
const mixed = ({ product, colour }: StockLine) => !colour && hasColours(product) && packsOf(product).length > 1;

/** Somebody set how many there should be. Only then is an empty shelf a warning. */
const watched = ({ sizes }: StockLine) => sizes.some((size) => size.minStock > 0);

/** What stands under the number on the shelf. */
function stockNote(line: StockLine) {
  const { product, sizes, colour } = line;
  const state = stockState({ sizes });
  if (product.hidden) return 'not sold';
  if (state === 'out') return watched(line) ? 'out of stock' : 'in stock';
  // Quarters and drums make no number together: how many of its colours are there says more.
  if (mixed(line)) return state === 'low' ? 'some colours low' : 'colours in stock';
  if (state === 'ok') return `${product.unit} in stock`;
  // Of several sizes the total says little when only one ran out: name it, or count them.
  const short = sizes.filter((size) => size.minStock > 0 && sizeState(size) !== 'ok');
  if (sizes.length === 1) return 'running low';
  if (short.length === 1) return `${(colour && short[0]!.pack) || shortName(short[0]!)} low`;
  return `${short.length} ${hasColours(product) && !colour ? 'colours' : 'sizes'} low`;
}

const colors = { out: 'text-danger-700', low: 'text-warning-800', ok: 'text-muted' };

/**
 * One product in the list: what it is and its price, and what is on the shelf. For one colour of it, what is left of each
 * size takes the place of the price. A tap opens the product.
 */
export default function ProductRow({ line, categories, wide, uncounted, onSaved, onDeleted }: ProductRowProps) {
  const { product, colour, sizes } = line;
  const state = product.hidden || (!watched(line) && stockState({ sizes }) === 'out') ? 'ok' : stockState({ sizes });
  const price = (colour && sizesInStock(line, formatQty)) || priceRange(sizes);
  // "Sunrise Gold Series" says its company already.
  const brand = product.brand && !product.name.toLowerCase().startsWith(product.brand.toLowerCase()) && product.brand;
  const stock = mixed(line) ? coloursOf(product).filter((entry) => entry.sizes.some((size) => size.stock > 0)).length : sizes.reduce((sum, size) => sum + size.stock, 0);
  const own = ownValues(product, categories.find((entry) => entry._id === product.categoryId));
  return (
    <Drawer
      title={product.name}
      component={({ open }) => (
        <button type="button" onClick={open} style={{ blockSize: rowHeight(wide) }} className={`flex w-full cursor-pointer items-center gap-3 border-b border-border px-3.5 text-start -outline-offset-2 hover:bg-sunken ${product.hidden ? 'bg-sunken' : 'bg-surface'}`}>
          {product.photo && (
            <span className="size-12 shrink-0 overflow-hidden rounded-small bg-sunken">
              <Photo src={product.photo} sizes={product.photoSizes} shownAt="48px" className="size-full object-cover" />
            </span>
          )}
          {colour && !product.photo && <Swatch name={colour.name} className="size-8" />}
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 leading-5 font-semibold text-ink"><bdi>{colour?.name ?? product.name}</bdi></span>
            <span className="block truncate text-sm leading-5 text-muted">{[...(colour ? [productTitle(product)] : [brand, sizesLabel(product)]), ...own].filter(Boolean).join(' · ')}</span>
            {!wide && <span className="block truncate text-sm leading-5 font-medium tabular-nums text-ink">{price}</span>}
          </span>
          {wide && <span className="shrink-0 text-end text-sm font-medium tabular-nums text-ink">{price}</span>}
          {(!uncounted || product.hidden) && <span className="max-w-28 lg:w-28 shrink-0 text-end">
            <span className={`block text-lg leading-6 font-semibold tabular-nums ${state === 'out' ? colors.out : stock > 0 ? 'text-ink' : 'text-muted'}`}>{formatQty(stock)}</span>
            <span className={`block text-xs leading-4 ${colors[state]}`}>{stockNote(line)}</span>
          </span>}
        </button>
      )}
    >
      <ProductDetails product={product} colour={colour?.name} categories={categories} onSaved={onSaved} onDeleted={onDeleted} />
    </Drawer>
  );
}
