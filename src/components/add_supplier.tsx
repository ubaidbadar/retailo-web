import api from '../config/api';
import supplierSchema from '../constants/supplier_schema';
import type OverlayTrigger from '../types/overlay_trigger';
import type Supplier from '../types/supplier';
import getCache from '../store/get_cache';
import toast from '../utils/toast';
import FormDrawer from './form_drawer';
import SupplierFields from './supplier_fields';

export default function AddSupplier({ onAdded, component }: { onAdded?: (supplier: Supplier) => void; component: OverlayTrigger }) {
  return (
    <FormDrawer
      title="Add supplier"
      schema={supplierSchema}
      onSave={(values) =>
        api.post<Supplier>('/suppliers', values).then((res) => {
          getCache.update<Supplier[]>(getCache.keyOf('/suppliers'), (list) => list && [...list, res.data].sort((a, b) => a.name.localeCompare(b.name)));
          toast.success(`${res.data.name} added`);
          onAdded?.(res.data);
        })
      }
      fields={(form) => <SupplierFields isNew {...form} />}
      component={component}
    />
  );
}
