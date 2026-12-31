import LoadFailed from '../../components/load_failed';
import SkeletonList from '../../components/skeleton_list';
import PageHeader from '../../components/page_header';
import useGet from '../../hooks/useGet';
import type Menu from '../../types/menu';
import AddProduct from './add_product';
import ProductsMenu from './products_menu';
import ProductList from './product_list';

/** What the store sells, and the categories it is sorted into. */
export default function ProductsPage() {
  const { data, loading, get, update } = useGet<Menu>('/menu');
  const onUpdate = (changes: Partial<Menu>) => update((current) => current && { ...current, ...changes });

  return (
    <>
      <PageHeader title="Products">
        {data && data.categories.length > 0 && <AddProduct menu={data} onUpdate={onUpdate} />}
        {data && <ProductsMenu menu={data} />}
      </PageHeader>
      {data ? <ProductList menu={data} onUpdate={onUpdate} /> : loading ? <SkeletonList rows={8} /> : <LoadFailed what="the products" onRetry={() => get()} />}
    </>
  );
}
