import { FolderOpen, Pencil } from 'lucide-react';
import AddButton from '../../../components/add_button';
import EmptyState from '../../../components/empty_state';
import FormDrawer from '../../../components/form_drawer';
import api from '../../../config/api';
import type Menu from '../../../types/menu';
import Button from '../../../ui/button';
import Drawer from '../../../ui/drawer/modal';
import IconButton from '../../../ui/icon_button';
import { BUILT_IN } from '../../../utils/category_filters';
import CategoryFields from './category_fields';
import CategoryRow from './category_row';
import categorySchema from './category_schema';

interface EditCategoriesProps {
  menu: Menu;
  onUpdate: (changes: Partial<Menu>) => void;
  /** Beside the word "Category" the pencil says enough. */
  iconOnly?: boolean;
}

/** The store's categories, in the order staff see them, opened from the filters they are part of. */
export default function EditCategories({ menu, onUpdate, iconOnly = false }: EditCategoriesProps) {
  const { categories } = menu;

  return (
    <Drawer
      title="Categories"
      component={({ open }) =>
        iconOnly ? <IconButton icon={Pencil} size="sm" aria-label="Edit categories" onClick={open} /> : <Button type="button" variant="outline" icon={Pencil} onClick={open}>Edit categories</Button>
      }
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{categories.length === 1 ? '1 category' : `${categories.length} categories`}</p>
        <FormDrawer
          title="Add category"
          schema={categorySchema}
          defaultValues={{ name: '', priority: categories.length + 1, filters: BUILT_IN }}
          onSave={(values) => api.post('/menu/categories', values).then((res) => onUpdate({ categories: res.data.categories }))}
          fields={(form) => <CategoryFields maxPriority={categories.length + 1} {...form} />}
          component={({ open }) => <AddButton onClick={open}>Add category</AddButton>}
        />
      </div>
      {categories.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No categories yet" text="Add one for each part of the store, like Pipes, Taps, Paint and Electrical." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card bg-surface shadow-card">
          {categories.map((category, index) => (
            <CategoryRow
              key={category._id}
              category={category}
              dishes={menu.items.filter((item) => item.categoryId === category._id).length}
              priority={index + 1}
              priorityLimit={categories.length}
              onSaved={(updated) => onUpdate({ categories: updated })}
              onDeleted={() => onUpdate({ categories: categories.filter((entry) => entry._id !== category._id) })}
            />
          ))}
        </ul>
      )}
    </Drawer>
  );
}
