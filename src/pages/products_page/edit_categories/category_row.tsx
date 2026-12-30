import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import Can from '../../../components/can';
import FormDrawer from '../../../components/form_drawer';
import type MenuCategory from '../../../types/menu_category';
import AlertModal from '../../../ui/alert_modal/modal';
import DropdownMenu from '../../../ui/dropdown_menu';
import IconButton from '../../../ui/icon_button';
import ListRow from '../../../ui/list_row';
import api from '../../../config/api';
import { allFilters } from '../../../utils/category_filters';
import getAxiosMessage from '../../../utils/get_axios_message';
import toast from '../../../utils/toast';
import CategoryFields from './category_fields';
import categorySchema from './category_schema';

interface CategoryRowProps {
  category: MenuCategory;
  /** How many dishes are in it. */
  dishes: number;
  priority: number;
  priorityLimit: number;
  onSaved: (categories: MenuCategory[]) => void;
  onDeleted: () => void;
}

export default function CategoryRow({ category, dishes, priority, priorityLimit, onSaved, onDeleted }: CategoryRowProps) {
  const remove = () => {
    if (dishes) {
      toast.error(`${category.name} still has products`);
      return;
    }
    api
      .delete(`/menu/categories/${category._id}`)
      .then(() => {
        toast.success(`${category.name} deleted`);
        onDeleted();
      })
      .catch((err) => toast.error(getAxiosMessage(err)));
  };

  return (
    <ListRow
      title={category.name}
      subtitle={dishes === 1 ? '1 product' : `${dishes} products`}
      actions={
        <Can permission="menu:update">
          <FormDrawer
            title="Edit category"
            schema={categorySchema}
            defaultValues={{ name: category.name, priority, filters: allFilters(category) }}
            onSave={(values) => api.patch(`/menu/categories/${category._id}`, values).then((res) => onSaved(res.data.categories))}
            fields={(form) => <CategoryFields maxPriority={priorityLimit} {...form} />}
            component={({ open: edit }) => (
              <AlertModal
                title={`Delete ${category.name}?`}
                description={dishes ? `It still has ${dishes} ${dishes === 1 ? 'product' : 'products'}. Move them to another category or delete them first.` : 'It has no products, so nothing else changes.'}
                confirmText="Delete category"
                cancelText="Keep it"
                onConfirm={remove}
                component={({ open: askDelete }) => (
                  <DropdownMenu
                    trigger={<IconButton icon={MoreVertical} aria-label={`More for ${category.name}`} aria-haspopup="menu" />}
                    items={[
                      { label: 'Edit', icon: Pencil, onClick: edit },
                      { label: 'Delete', icon: Trash2, danger: true, onClick: askDelete },
                    ]}
                  />
                )}
              />
            )}
          />
        </Can>
      }
    />
  );
}
