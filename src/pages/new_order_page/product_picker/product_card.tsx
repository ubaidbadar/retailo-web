import productTitle from '@shared/product_title';
import type CartItem from '../../../types/cart_item';
import type MenuCategory from '../../../types/menu_category';
import { ownValues } from '../../../utils/category_filters';
import { hasColours, sizesLabel } from '../../../utils/colours';
import type { StockLine } from '../../../utils/stock_lines';
import SizeButton, { sizeButtonClasses } from './size_button';
import SizePicker from './size_picker';

interface ProductCardProps {
  line: StockLine;
  category?: MenuCategory;
  search: string;
  /** This product's lines on the bill. */
  lines: CartItem[];
  onAdd: (item: CartItem) => void;
}

/** Two rows of three; what does not fit is behind the last one. */
const FIT = 6;

/** One product, or one colour of it, with a button for every size: a tap puts one on the bill. */
export default function ProductCard({ line: { product, colour, sizes }, category, search, lines, onAdd }: ProductCardProps) {
  const inBill = (sizeId: string) => lines.filter((line) => line.sizeId === sizeId).reduce((sum, line) => sum + line.qty, 0);
  // All its colours at once: which one comes first.
  const whichColour = !colour && hasColours(product);
  const shown = sizes.length > FIT ? sizes.slice(0, FIT - 1) : sizes;
  const title = colour ? colour.name : product.name;
  const details = [...(colour ? [productTitle(product)] : [product.brand, whichColour && sizesLabel(product)]), ...ownValues(product, category)].filter(Boolean).join(' · ');
  const chosen = lines.length > 0;
  /** Nothing to choose: its one button sits beside the name, so a phone shows twice as many products. */
  const single = !whichColour && shown.length === 1;

  return (
    <li className={`flex gap-3 rounded-card ${single ? 'items-center justify-between' : 'flex-col'} bg-surface p-3 shadow-card ${chosen ? 'ring-2 ring-primary' : ''}`}>
      <div className="min-w-0">
        <h2 className="wrap-break-word text-sm leading-5 font-semibold text-ink"><bdi>{title}</bdi></h2>
        {details && <p className="truncate text-xs text-muted"><bdi>{details}</bdi></p>}
      </div>
      <div className={single ? 'w-32 shrink-0' : 'mt-auto grid grid-cols-[repeat(auto-fit,minmax(5.75rem,1fr))] gap-2'}>
        {whichColour ? (
          <SizePicker product={product} search={search} onAdd={onAdd} component={({ open }) => (
            <button type="button" onClick={open} className={`${sizeButtonClasses} col-span-full items-center text-sm font-semibold text-ink`}>
              Pick a colour or code
            </button>
          )} />
        ) : (
          shown.map((size) => <SizeButton key={size._id} product={product} colour={colour} size={size} title={title} search={search} qty={inBill(size._id)} onAdd={onAdd} />)
        )}
        {shown.length < sizes.length && !whichColour && (
          <SizePicker product={product} colour={colour?.key} search={search} onAdd={onAdd} component={({ open }) => (
            <button type="button" onClick={open} aria-label={`${title}, ${sizes.length - shown.length} more sizes`} className={`${sizeButtonClasses} items-center text-sm font-semibold text-ink`}>
              +{sizes.length - shown.length} more
            </button>
          )} />
        )}
      </div>
    </li>
  );
}
