import { Pencil, Trash2 } from 'lucide-react';
import Can from '../../components/can';
import FormDrawer from '../../components/form_drawer';
import api from '../../config/api';
import useCan from '../../hooks/useCan';
import type MenuCategory from '../../types/menu_category';
import type MenuItem from '../../types/menu_item';
import AlertModal from '../../ui/alert_modal/modal';
import Button from '../../ui/button';
import { filtersOf, isOwn, labelOf } from '../../utils/category_filters';
import { hasColours } from '../../utils/colours';
import formatQty from '../../utils/format_qty';
import formatRate from '../../utils/format_rate';
import getAxiosMessage from '../../utils/get_axios_message';
import { sizeState } from '../../utils/stock_state';
import toast from '../../utils/toast';
import ColourStock from './colour_stock';
import CountStock from './count_stock';
import ProductFields from './product_fields';
import productFormValues from './product_form_values';
import productSchema from './product_schema';
import StockHistory from './stock_history';

interface ProductDetailsProps {
  product: MenuItem;
  /** The colour it was opened from: its line is shown first. */
  colour?: string;
  categories: MenuCategory[];
  onSaved: (product: MenuItem) => void;
  onDeleted: (id: string) => void;
}

const colors = { out: 'text-danger-700', low: 'text-warning-800', ok: 'text-ink' };

/** One product: its sizes with price, cost and stock, what can be done with it, and its stock history. */
export default function ProductDetails({ product, colour, categories, onSaved, onDeleted }: ProductDetailsProps) {
  const canCost = useCan('menu:cost');
  // Costs come from purchases: until the first one there is nothing to show.
  const seesCost = canCost && product.sizes.some((size) => size.cost);
  const category = categories.find((entry) => entry._id === product.categoryId);
  const own = filtersOf(category).filter((filter) => isOwn(filter.key));
  // Plain sizes may hold a colour too, unless the category has its own word for them.
  const sizeLabel = labelOf(category, 'size');
  const remove = () =>
    api
      .delete<{ hidden: boolean }>(`/menu/items/${product._id}`)
      .then(({ data }) => {
        if (data.hidden) onSaved({ ...product, hidden: true });
        else onDeleted(product._id);
        toast.success(data.hidden ? `${product.name} is taken off sale. Its history is kept.` : `${product.name} deleted`);
      })
      .catch((err) => toast.error(getAxiosMessage(err)));

  return (
    <div className="flex flex-col gap-6">
      <p className="-mt-2 text-sm text-muted">{[product.brand, category?.name, ...own.flatMap(({ key, label }) => product.details?.filter((entry) => entry.key === key).map((entry) => `${label}: ${entry.value}`) ?? [])].filter(Boolean).join(' · ')}</p>
      <div className="grid auto-cols-fr grid-flow-col gap-2">
        <Can permission="menu:update">
          <FormDrawer
            title="Edit product"
            schema={productSchema}
            defaultValues={productFormValues(product)}
            onSave={(values) => api.patch<MenuItem>(`/menu/items/${product._id}`, values).then((res) => onSaved(res.data))}
            fields={(form) => <ProductFields categories={categories} {...form} />}
            component={({ open }) => <Button icon={Pencil} onClick={open}>Edit</Button>}
          />
        </Can>
        <Can permission="menu:stock">
          <CountStock product={product} onSaved={onSaved} />
        </Can>
      </div>

      {hasColours(product) ? <ColourStock product={product} colour={colour} /> : <table className="w-full text-sm">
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

      <section>
        <h3 className="mb-1 text-heading text-ink">Stock history</h3>
        {/* Asked again after a count or an edit. */}
        <StockHistory key={product.sizes.map((size) => size.stock).join()} product={product} />
      </section>

      {!product.hidden && (
        <Can permission="menu:update">
          <AlertModal
            title={`Delete ${product.name}?`}
            description="It can no longer be sold. If it was ever sold or bought, its bills and stock history are kept."
            confirmText="Delete product"
            cancelText="Keep it"
            onConfirm={remove}
            component={({ open }) => <Button variant="danger" icon={Trash2} className="self-start" onClick={open}>Delete</Button>}
          />
        </Can>
      )}
    </div>
  );
}
