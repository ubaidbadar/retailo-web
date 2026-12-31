import { useState } from 'react';
import PageHeader from '../../components/page_header';
import type ParsedSheet from '../../types/parsed_sheet';
import type ProductsImportAnswer from '../../types/products_import_answer';
import ImportCheck from './import_check';
import ImportDone from './import_done';
import ListPicker from './list_picker';

/** Pick a file, check what is in it, import. The step follows from what is set. */
export default function ProductsImportPage() {
  const [step, setStep] = useState<{ sheet?: ParsedSheet; result?: ProductsImportAnswer }>({});

  return (
    <>
      <PageHeader title="Import products" subtitle="With categories, sizes and stock" backTo="/products" backLabel="Products" />
      {step.result ? (
        <ImportDone result={step.result} onAgain={() => setStep({})} />
      ) : step.sheet ? (
        <ImportCheck sheet={step.sheet} onDone={(result) => setStep({ result })} onBack={() => setStep({})} />
      ) : (
        <ListPicker onRead={(sheet) => setStep({ sheet })} />
      )}
    </>
  );
}
