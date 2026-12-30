import useCan from '../../hooks/useCan';
import type MenuCategory from '../../types/menu_category';
import type MenuItem from '../../types/menu_item';
import { filtersOf, isOwn, labelOf } from '../../utils/category_filters';
import { hasColours, sizesLabel } from '../../utils/colours';
import formatQty from '../../utils/format_qty';
import formatRate from '../../utils/format_rate';
import { sizeState } from '../../utils/stock_state';
import ColourStock from './colour_stock';
import ProductMenu from './product_menu';

interface ProductDetailsProps {
  product: MenuItem;
  /** The colour it was opened from: its line is shown first. */
  colour?: string;
  categories: MenuCategory[];
  onSaved: (product: MenuItem) => void;
  onDeleted: (id: string) => void;
}

const colors = { out: 'text-danger-700', low: 'text-warning-800', ok: 'text-ink' };

/** One product: its sizes with price, cost and stock. What can be done with it is in the ⋮ menu. */
export default function ProductDetails({ product, colour, categories, onSaved, onDeleted }: ProductDetailsProps) {
  const canCost = useCan('menu:cost');
  // Costs come from purchases: until the first one there is nothing to show.
  const seesCost = canCost && product.sizes.some((size) => size.cost);
  const category = categories.find((entry) => entry._id === product.categoryId);
  const own = filtersOf(category).filter((filter) => isOwn(filter.key));
  // Plain sizes may hold a colour too, unless the category has its own word for them.
  const sizeLabel = labelOf(category, 'size');
  const about = [product.brand, category?.name, hasColours(product) && sizesLabel(product), ...own.flatMap(({ key, label }) => product.details?.filter((entry) => entry.key === key).map((entry) => `${label}: ${entry.value}`) ?? [])].filter(Boolean).join(' · ');

  return (
    <div className="flex flex-col gap-4">
      <ProductMenu product={product} categories={categories} onSaved={onSaved} onDeleted={onDeleted} />
      {about && <p className="-mt-2 text-sm text-muted">{about}</p>}

      {hasColours(product) ? <ColourStock product={product} colour={colour} onSaved={onSaved} /> : <table className="w-full text-sm">
        <thead className="text-xs text-muted">
          <tr className="border-b border-border">
            <th scope="col" className="py-2 text-start font-medium">{sizeLabel && sizeLabel !== 'Size' ? sizeLabel : 'Size or colour'}</th>
            {seesCost && <th scope="col" className="py-2 text-end font-medium">Cost</th>}
            <th scope="col" className="py-2 text-end font-medium">Price</th>
            <th scope="col" className="py-2 text-end font-medium">Stock</th>
          </tr>
        </thead>
        <tbody>
          {product.sizes.map((size) => (
            <tr key={size._id} className="border-b border-border last:border-0">
              <th scope="row" className="py-2.5 pe-2 text-start font-medium text-ink">
                <bdi>{size.name || product.name}</bdi>
                {size.barcode && <span className="block text-xs font-normal text-muted">{size.barcode}</span>}
              </th>
              {seesCost && <td className="py-2.5 text-end tabular-nums whitespace-nowrap">{size.cost ? formatRate(size.cost) : <span className="text-muted">–</span>}</td>}
              <td className="py-2.5 ps-2 text-end tabular-nums whitespace-nowrap text-ink">{formatRate(size.price)}</td>
              <td className={`py-2.5 ps-2 text-end font-semibold tabular-nums whitespace-nowrap ${colors[sizeState(size)]}`}>{formatQty(size.stock, product.unit)}</td>
            </tr>
          ))}
        </tbody>
      </table>}
    </div>
  );
}
