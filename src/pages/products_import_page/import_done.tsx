import { CircleCheck } from 'lucide-react';
import { Link } from 'react-router';
import SectionCard from '../../components/section_card';
import SkippedRows from '../../components/skipped_rows';
import type ProductsImportAnswer from '../../types/products_import_answer';
import Button from '../../ui/button';

/** What was imported, and every product that could not be saved with why. */
export default function ImportDone({ result, onAgain }: { result: ProductsImportAnswer; onAgain: () => void }) {
  const { added, updated, unchanged, skipped } = result;
  const parts = [`${added} added`, updated && `${updated} updated`, unchanged && `${unchanged} left as they were`, skipped.length && `${skipped.length} skipped`];
  return (
    <SectionCard
      title="Import finished"
      footer={
        <>
          <Button variant="ghost" onClick={onAgain}>
            Import another file
          </Button>
          <Button as={Link} to="/products">
            See products
          </Button>
        </>
      }
    >
      <p className="flex items-center gap-2 text-base font-medium text-ink">
        <CircleCheck size={20} className="shrink-0 text-success-700" aria-hidden="true" />
        {parts.filter(Boolean).join(', ')}
      </p>
      {skipped.length > 0 && <SkippedRows rows={skipped} className="mt-4" />}
    </SectionCard>
  );
}
