import { Package } from 'lucide-react';
import EmptyState from '../../../components/empty_state';
import LoadFailed from '../../../components/load_failed';
import SkeletonGrid from '../../../components/skeleton_grid';
import type FormComponentProps from '../../../types/form_component_props';
import type Menu from '../../../types/menu';
import useCan from '../../../hooks/useCan';
import PickerBody from './picker_body';

interface ProductPickerProps extends FormComponentProps {
  menu: { data?: Menu; loading: boolean; get: () => void };
}

/** The products that can be sold; the ones taken off sale are left out. */
export default function ProductPicker({ menu: { data, loading, get }, ...props }: ProductPickerProps) {
  const canQuickAdd = useCan('menu:quick_add');
  if (!data) return loading ? <SkeletonGrid tiles={6} columns="grid-cols-2 sm:grid-cols-3" height="h-20" /> : <LoadFailed what="the products" onRetry={() => get()} />;
  const items = data.items.filter((item) => !item.hidden);
  if (!items.length && !canQuickAdd) return <EmptyState icon={Package} title="Nothing to sell yet" text="Ask the owner to add products first." />;
  return <PickerBody {...props} menu={{ ...data, items, categories: data.categories.filter((category) => items.some((item) => item.categoryId === category._id)) }} />;
}
