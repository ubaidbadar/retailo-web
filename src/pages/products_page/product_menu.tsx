import { ClipboardCheck, History, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import FormDrawer from '../../components/form_drawer';
import api from '../../config/api';
import useCan from '../../hooks/useCan';
import type MenuCategory from '../../types/menu_category';
import type MenuItem from '../../types/menu_item';
import AlertModal from '../../ui/alert_modal/modal';
import Drawer from '../../ui/drawer/modal';
import DrawerActions from '../../ui/drawer_actions';
import DropdownMenu from '../../ui/dropdown_menu';
import IconButton from '../../ui/icon_button';
import getAxiosMessage from '../../utils/get_axios_message';
import toast from '../../utils/toast';
import CountStock from './count_stock';
import ProductFields from './product_fields';
import productFormValues from './product_form_values';
import productSchema from './product_schema';
import StockHistory from './stock_history';

interface ProductMenuProps {
  product: MenuItem;
  categories: MenuCategory[];
  onSaved: (product: MenuItem) => void;
  onDeleted: (id: string) => void;
}

/** The ⋮ of an open product: edit it, count its stock, see how the stock moved, or delete it. */
export default function ProductMenu({ product, categories, onSaved, onDeleted }: ProductMenuProps) {
  const canUpdate = useCan('menu:update');
  const canCount = useCan('menu:stock');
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
    <DrawerActions>
      <FormDrawer
        title="Edit product"
        schema={productSchema}
        defaultValues={productFormValues(product)}
        onSave={(values) => api.patch<MenuItem>(`/menu/items/${product._id}`, values).then((res) => onSaved(res.data))}
        fields={(form) => <ProductFields categories={categories} {...form} />}
        component={({ open: edit }) => (
          <CountStock product={product} onSaved={onSaved} component={({ open: count }) => (
            <Drawer title="Stock history" component={({ open: history }) => (
              <AlertModal
                title={`Delete ${product.name}?`}
                description="It can no longer be sold. If it was ever sold or bought, its bills and stock history are kept."
                confirmText="Delete product"
                cancelText="Keep it"
                onConfirm={remove}
                component={({ open: askDelete }) => (
                  <DropdownMenu
                    trigger={<IconButton icon={MoreVertical} aria-label={`More for ${product.name}`} aria-haspopup="menu" />}
                    items={[
                      ...(canUpdate ? [{ label: 'Edit', icon: Pencil, onClick: edit }] : []),
                      ...(canCount ? [{ label: 'Count stock', icon: ClipboardCheck, onClick: count }] : []),
                      { label: 'Stock history', icon: History, onClick: history },
                      ...(canUpdate && !product.hidden ? [{ label: 'Delete', icon: Trash2, danger: true, onClick: askDelete }] : []),
                    ]}
                  />
                )}
              />
            )}>
              <StockHistory product={product} />
            </Drawer>
          )} />
        )}
      />
    </DrawerActions>
  );
}
