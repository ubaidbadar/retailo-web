import { useSearchParams } from 'react-router';
import AddButton from '../../components/add_button';
import Can from '../../components/can';
import FormDrawer from '../../components/form_drawer';
import api from '../../config/api';
import type Menu from '../../types/menu';
import type MenuItem from '../../types/menu_item';
import upsertById from '../../utils/upsert_by_id';
import ProductFields from './product_fields';
import { newProductValues } from './product_form_values';
import productSchema from './product_schema';

/** A new product, in the category that is open. */
export default function AddProduct({ menu, onUpdate }: { menu: Menu; onUpdate: (changes: Partial<Menu>) => void }) {
  const [params] = useSearchParams();
  return (
    <Can permission="menu:update">
      <FormDrawer
        title="Add product"
        schema={productSchema}
        defaultValues={newProductValues(params.get('cat') ?? '')}
        onSave={(values) => api.post<MenuItem>('/menu/items', values).then((res) => onUpdate({ items: upsertById(menu.items, res.data) }))}
        fields={(form) => <ProductFields isNew categories={menu.categories} {...form} />}
        component={({ open }) => <AddButton onClick={open}>Add product</AddButton>}
      />
    </Can>
  );
}
