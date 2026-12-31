import { useState } from 'react';
import SectionCard from '../../components/section_card';
import SkippedRows from '../../components/skipped_rows';
import api from '../../config/api';
import useGet from '../../hooks/useGet';
import type Menu from '../../types/menu';
import type ParsedSheet from '../../types/parsed_sheet';
import type ProductsImportAnswer from '../../types/products_import_answer';
import Button from '../../ui/button';
import Tabs from '../../ui/tabs';
import formatRs from '../../utils/format_rs';
import getAxiosMessage from '../../utils/get_axios_message';
import importProducts, { inParts, productKey } from '../../utils/import_products';
import refreshMenu from '../../utils/refresh_menu';

interface ImportCheckProps {
  sheet: ParsedSheet;
  onDone: (result: ProductsImportAnswer) => void;
  onBack: () => void;
}

const EXISTING: { value: 'skip' | 'update'; label: string }[] = [
  { value: 'skip', label: 'Leave as they are' },
  { value: 'update', label: 'Update prices' },
];
const FIRST_ROWS = 5;
const TITLES = [
  { title: 'Category', className: 'text-start max-sm:hidden' },
  { title: 'Product', className: 'text-start' },
  { title: 'Size or colour', className: 'text-start max-sm:hidden' },
  { title: 'Price', className: 'text-end' },
  { title: 'Stock', className: 'text-end' },
];

const count = (amount: number, one: string, many = `${one}s`) => `${amount.toLocaleString()} ${amount === 1 ? one : many}`;

/** What the file holds, what is wrong in it, and what to do with products already there. Nothing is saved before Import. */
export default function ImportCheck({ sheet, onDone, onBack }: ImportCheckProps) {
  const [{ products, problems, missing }] = useState(() => importProducts(sheet));
  const [onExisting, setOnExisting] = useState<'skip' | 'update'>('skip');
  const [sent, setSent] = useState<number>();
  const [error, setError] = useState('');
  const { data: menu } = useGet<Menu>('/menu');

  const saved = new Set(menu?.items.map(productKey));
  const existing = products.filter((product) => saved.has(productKey(product))).length;
  const lines = products.flatMap((product) => product.sizes.map((size) => ({ product, size })));
  const categories = new Set(products.map((product) => product.category.toLowerCase())).size;
  const change = (
    <Button variant="outline" disabled={sent !== undefined} onClick={onBack}>
      Change file
    </Button>
  );

  if (!products.length) {
    return (
      <SectionCard title={sheet.fileName} description={missing.length ? `There is no column called ${missing.join(' or ')}. Name the columns in the first row, or start from the example file.` : 'No row in this file can be used.'} action={change} compactHeader>
        {problems.length > 0 && <SkippedRows rows={problems} />}
      </SectionCard>
    );
  }

  /** One part after the other. If one fails, those before it are saved, and importing again leaves them as they are. */
  const send = async () => {
    setError('');
    setSent(0);
    const total: ProductsImportAnswer = { added: 0, updated: 0, unchanged: 0, skipped: [] };
    let done = 0;
    try {
      for (const items of inParts(products)) {
        const { data } = await api.post<ProductsImportAnswer>('/menu/bulk', { items, onExisting });
        total.added += data.added;
        total.updated += data.updated;
        total.unchanged += data.unchanged;
        total.skipped.push(...data.skipped);
        done += items.length;
        setSent(done);
      }
      onDone(total);
    } catch (err) {
      setError(`${getAxiosMessage(err)}${done ? ` The first ${count(done, 'product')} are saved. Import again to go on; nothing is added twice.` : ''}`);
      setSent(undefined);
    } finally {
      refreshMenu(0);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <SectionCard title={sheet.fileName} description={`${count(products.length, 'product')} in ${count(categories, 'category', 'categories')}, with ${count(lines.length, 'price')}`} action={change} compactHeader flush>
        <table className="w-full text-sm">
          <thead className="bg-sunken/50 text-muted">
            <tr>
              {TITLES.map(({ title, className }) => (
                <th key={title} scope="col" className={`px-4 py-2 font-medium ${className}`}>
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {lines.slice(0, FIRST_ROWS).map(({ product, size }, index) => (
              <tr key={index}>
                <td className="px-4 py-2 max-sm:hidden">{product.category}</td>
                <td className="px-4 py-2">
                  <span className="text-ink">{product.name}</span>
                  <span className="block text-xs text-muted">
                    {product.brand}
                    <span className="sm:hidden">{product.brand && size.name && ' · '}{size.name}</span>
                  </span>
                  <span className="block text-xs text-muted sm:hidden">{product.category}</span>
                </td>
                <td className="px-4 py-2 max-sm:hidden">{size.name}</td>
                <td className="px-4 py-2 text-end tabular-nums whitespace-nowrap">{formatRs(size.price)}</td>
                <td className="px-4 py-2 text-end tabular-nums">{size.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {lines.length > FIRST_ROWS && <p className="border-t border-border px-4 py-3 text-sm text-muted">and {count(lines.length - FIRST_ROWS, 'more row', 'more rows')}</p>}
      </SectionCard>
      {problems.length > 0 && (
        <SectionCard title={`${count(problems.length, 'row')} left out`} description="Fix them in the file and pick it again, or import without them.">
          <SkippedRows rows={problems} />
        </SectionCard>
      )}
      {existing > 0 && (
        <SectionCard title="Products you already have" description={`${existing.toLocaleString()} of these ${products.length.toLocaleString()}. Their stock never changes here.${onExisting === 'update' ? ' New sizes and colours are added.' : ''}`}>
          <Tabs name="onExisting" label="Products you already have" options={EXISTING} value={onExisting} onChange={setOnExisting} wrap />
        </SectionCard>
      )}
      {error && <p role="alert" className="max-w-3xl rounded-control border border-danger-200 bg-danger-50 px-3 py-2 text-sm font-medium text-danger-700">{error}</p>}
      <div className="flex max-w-3xl justify-end">
        <Button size="lg" disabled={sent !== undefined} onClick={() => void send()}>
          {sent === undefined ? `Import ${count(products.length, 'product')}` : `Importing… ${sent.toLocaleString()} of ${products.length.toLocaleString()}`}
        </Button>
      </div>
    </div>
  );
}
