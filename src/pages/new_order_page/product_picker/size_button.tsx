import UNITS, { allowsDecimals } from '@shared/units';
import type CartItem from '../../../types/cart_item';
import type MenuItem from '../../../types/menu_item';
import type MenuSize from '../../../types/menu_size';
import cartItemOf from '../../../utils/cart_item_of';
import type { Colour } from '../../../utils/colours';
import formatQty from '../../../utils/format_qty';
import formatRate from '../../../utils/format_rate';
import SizePicker from './size_picker';

interface SizeButtonProps {
  product: MenuItem;
  colour?: Colour;
  size: MenuSize;
  /** What the card is called, for those who hear the button without seeing the card. */
  title: string;
  search: string;
  /** How many of it are on the bill. */
  qty: number;
  onAdd: (item: CartItem) => void;
}

export const sizeButtonClasses = 'flex min-h-16 w-full min-w-0 cursor-pointer flex-col justify-center rounded-control border px-2.5 py-2 text-start transition-colors border-border bg-sunken hover:bg-hover';

/** One size of a product: its price and what is left after this bill. One sold by length or weight asks how much. */
export default function SizeButton({ product, colour, size, title, search, qty, onAdd }: SizeButtonProps) {
  const name = (colour ? size.pack : size.name) || (UNITS.find((unit) => unit.value === product.unit)?.label ?? 'Piece');
  const left = size.stock - qty;

  const button = (onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${title}, ${name}, ${formatRate(size.price)}${product.newItem ? '' : left > 0 ? `, ${formatQty(left, product.unit)} left` : ', none left'}${qty ? `, ${formatQty(qty)} on the bill` : ''}`}
      className={qty ? sizeButtonClasses.replace('border-border bg-sunken hover:bg-hover', 'border-primary bg-primary-soft') : sizeButtonClasses}
    >
      <span className="flex w-full items-baseline justify-between gap-1 text-xs font-medium text-body">
        <span className="min-w-0 wrap-break-word"><bdi>{name}</bdi></span>
        {qty > 0 && <span className="shrink-0 font-semibold tabular-nums text-primary">× {formatQty(qty)}</span>}
      </span>
      <span className="text-sm font-semibold whitespace-nowrap tabular-nums text-ink">{formatRate(size.price)}</span>
      {!product.newItem && <span className={`text-xs tabular-nums ${left > 0 ? 'text-muted' : 'text-danger-700'}`}>{left > 0 ? `${formatQty(left, product.unit)} left` : 'None left'}</span>}
    </button>
  );

  if (!allowsDecimals(product.unit)) return button(() => onAdd(cartItemOf(product, size)));
  return <SizePicker product={product} colour={colour?.key} sizeId={size._id} search={search} onAdd={onAdd} component={({ open }) => button(open)} />;
}
