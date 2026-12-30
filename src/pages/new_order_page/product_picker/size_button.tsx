import UNITS, { allowsDecimals } from '@shared/units';
import type CartItem from '../../../types/cart_item';
import type MenuItem from '../../../types/menu_item';
import type MenuSize from '../../../types/menu_size';
import cartItemOf from '../../../utils/cart_item_of';
import type { Colour } from '../../../utils/colours';
import colourShade from '../../../utils/colour_shade';
import formatQty from '../../../utils/format_qty';
import formatRate from '../../../utils/format_rate';
import packParts from '../../../utils/pack_parts';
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

export const sizeButtonClasses = 'relative flex min-h-16 w-full min-w-0 cursor-pointer flex-col justify-center rounded-control border px-2 py-1.5 text-start transition-colors border-border bg-sunken hover:bg-hover';

/** One size of a product: its price and what is left after this bill. One sold by length or weight asks how much. */
export default function SizeButton({ product, colour, size, title, search, qty, onAdd }: SizeButtonProps) {
  const name = (colour ? size.pack : size.name) || (UNITS.find((unit) => unit.value === product.unit)?.label ?? 'Piece');
  const label = packParts(name);
  const left = size.stock - qty;
  /** Red only for what is watched: a shop that has not counted yet is not out of everything. */
  const shade = qty && colour ? colourShade(colour.name) : undefined;
  const leftColor = shade ? '' : left > 0 || !size.minStock ? 'text-muted' : 'text-danger-700';

  const button = (onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${title}, ${name}, ${formatRate(size.price)}${product.newItem ? '' : left > 0 ? `, ${formatQty(left, product.unit)} left` : ', none left'}${qty ? `, ${formatQty(qty)} on the bill` : ''}`}
      className={qty ? sizeButtonClasses.replace('border-border bg-sunken hover:bg-hover', 'border-primary bg-primary-soft ring-1 ring-primary') : sizeButtonClasses}
      style={shade}
    >
      {/* How many are on the bill, on the corner so it never pushes the name. */}
      {qty > 0 && <span className="absolute -top-2 -inset-e-2 min-w-6 rounded-pill bg-primary px-1.5 text-center text-xs leading-6 font-semibold tabular-nums text-on-primary">{formatQty(qty)}</span>}
      <span className={`w-full text-xs font-medium wrap-break-word ${shade ? '' : 'text-body'}`}><bdi>{label.name}</bdi></span>
      {label.measure && <span className={`text-xs ${shade ? '' : 'text-muted'}`}><bdi>{label.measure}</bdi></span>}
      <span className={`text-sm font-semibold whitespace-nowrap tabular-nums ${shade ? '' : 'text-ink'}`}>{formatRate(size.price)}</span>
      {!product.newItem && <span className={`text-xs tabular-nums ${leftColor}`}>{left > 0 ? `${formatQty(left)} left` : 'None left'}</span>}
    </button>
  );

  if (!allowsDecimals(product.unit)) return button(() => onAdd(cartItemOf(product, size)));
  return <SizePicker product={product} colour={colour?.key} sizeId={size._id} search={search} onAdd={onAdd} component={({ open }) => button(open)} />;
}
