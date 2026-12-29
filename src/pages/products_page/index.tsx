import { useSearchParams } from 'react-router';
import LoadFailed from '../../components/load_failed';
import PageHeader from '../../components/page_header';
import SkeletonList from '../../components/skeleton_list';
import useCan from '../../hooks/useCan';
import useGet from '../../hooks/useGet';
import type Menu from '../../types/menu';
import Tabs from '../../ui/tabs';
import withParam from '../../utils/with_param';
import CategoriesTab from './categories_tab';
import ProductList from './product_list';

/** What the store sells, and the categories it is sorted into. */
export default function ProductsPage() {
  const { data, loading, get, update } = useGet<Menu>('/menu');
  const canEdit = useCan('menu:update');
  const [params, setParams] = useSearchParams();
  const tab = canEdit && params.get('tab') === 'categories' ? 'categories' : 'products';
  const onUpdate = (changes: Partial<Menu>) => update((current) => current && { ...current, ...changes });

  return (
    <>
      <PageHeader title="Products">
        {canEdit && (
          <Tabs name="tab" label="Show" options={[{ value: 'products', label: 'Products' }, { value: 'categories', label: 'Categories' }]} value={tab} onChange={(value) => setParams((prev) => withParam(prev, 'tab', value, 'products'), { replace: true })} />
        )}
      </PageHeader>
      {data ? (
        tab === 'categories' ? <CategoriesTab menu={data} onUpdate={onUpdate} /> : <ProductList menu={data} onUpdate={onUpdate} />
      ) : loading ? (
        <SkeletonList rows={8} />
      ) : (
        <LoadFailed what="the products" onRetry={() => get()} />
      )}
    </>
  );
}
