import { allowsDecimals } from '@shared/units';
import productTitle from '@shared/product_title';
import type CartItem from '../../../types/cart_item';
import type MenuItem from '../../../types/menu_item';
import cartItemOf from '../../../utils/cart_item_of';
import { sizesLabel, type Colour } from '../../../utils/colours';
import formatQty from '../../../utils/format_qty';
import priceRange from '../../../utils/price_range';
import stockState from '../../../utils/stock_state';
import SizePicker from './size_picker';

interface ProductTileProps {
  product: MenuItem;
  /** The one colour that was searched for: the tile is about it alone. */
  colour?: Colour;
  search: string;
  wide: boolean;
  /** This product's lines on the bill. */
  lines: CartItem[];
  onAdd: (item: CartItem) => void;
}

const stockColor = { out: 'text-danger-700', low: 'text-warning-800', ok: 'text-muted' };

/** A tap adds a plain product; one with sizes, or sold by length or weight, first asks which and how much. */
export default function ProductTile({ product, colour, search, wide, lines, onAdd }: ProductTileProps) {
  const sizes = colour?.sizes ?? product.sizes;
  const [first] = sizes;
  const asks = sizes.length > 1 || allowsDecimals(product.unit);
  const qty = lines.reduce((sum, line) => sum + line.qty, 0);
  const stock = sizes.reduce((sum, size) => sum + Math.max(size.stock, 0), 0);
  const title = colour ? colour.name : product.name;
  const details = colour ? productTitle(product) : [product.brand, sizesLabel(product)].filter(Boolean).join(' · ');

  const inBill = qty > 0 && (
    <span aria-label={`${formatQty(qty)} on the bill`} className="min-w-6 shrink-0 rounded-pill bg-primary px-1.5 text-center text-xs leading-6 font-semibold tabular-nums text-on-primary">
      {formatQty(qty)}
    </span>
  );
  const shelf = !product.newItem && (
    <span className={`text-xs tabular-nums ${stockColor[stockState({ sizes })]}`}>{stock > 0 ? `${formatQty(stock, product.unit)} in stock` : 'None in stock'}</span>
  );

  const tile = (onClick: () => void) =>
    wide ? (
      <button type="button" onClick={onClick} className="flex min-h-28 w-full flex-1 cursor-pointer flex-col items-start rounded-card p-3 text-start -outline-offset-2">
        <span className="wrap-break-word text-sm leading-5 font-medium text-ink"><bdi>{title}</bdi></span>
        {details && <span className="mt-0.5 block w-full truncate text-xs text-muted">{details}</span>}
        <span className="mt-auto flex w-full items-end justify-between gap-2 pt-2">
          <span className="min-w-0">
            <span className="block wrap-break-word text-sm font-semibold tabular-nums text-ink">{priceRange(sizes)}</span>
            {shelf}
          </span>
          {inBill}
        </span>
      </button>
    ) : (
      <button type="button" onClick={onClick} className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-3 py-2 text-start -outline-offset-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink"><bdi>{title}</bdi></span>
          <span className="flex gap-2 truncate text-xs text-muted">
            {details && <span className="truncate">{details}</span>}
            {shelf}
          </span>
        </span>
        <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">{priceRange(sizes)}</span>
        {inBill}
      </button>
    );

  return (
    <li className={wide ? `relative flex min-h-28 flex-col rounded-card bg-surface shadow-card transition-shadow ${qty ? 'ring-2 ring-primary' : 'hover:shadow-lg'}` : qty ? 'bg-primary-soft/40' : ''}>
      {asks ? <SizePicker product={product} colour={colour?.key} search={search} onAdd={onAdd} component={({ open }) => tile(open)} /> : tile(() => onAdd(cartItemOf(product, first!)))}
    </li>
  );
}
