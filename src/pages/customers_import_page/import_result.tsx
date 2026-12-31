import { CircleCheck } from 'lucide-react';
import { Link } from 'react-router';
import SectionCard from '../../components/section_card';
import SkippedRows from '../../components/skipped_rows';
import type ImportAnswer from '../../types/import_answer';
import Button from '../../ui/button';

/** What was imported, and every skipped row with why, so the file can be fixed and imported again. */
export default function ImportResult({ result, onAgain }: { result: ImportAnswer; onAgain: () => void }) {
  return (
    <SectionCard
      title="Import finished"
      footer={
        <>
          <Button variant="ghost" onClick={onAgain}>
            Import another file
          </Button>
          <Button as={Link} to="/customers">
            See customers
          </Button>
        </>
      }
    >
      <p className="flex items-center gap-2 text-base font-medium text-ink">
        <CircleCheck size={20} className="text-success-700" aria-hidden="true" />
        {result.added} added{result.filled ? `, ${result.filled} updated` : ''}
        {result.skipped.length ? `, ${result.skipped.length} skipped` : ''}
      </p>
      {result.skipped.length > 0 && <SkippedRows rows={result.skipped} className="mt-4" />}
    </SectionCard>
  );
}
