import { Contact } from 'lucide-react';
import SectionCard from '../../components/section_card';
import SheetButton from '../../components/sheet_button';
import type ParsedSheet from '../../types/parsed_sheet';
import Button from '../../ui/button';
import toast from '../../utils/toast';

interface ContactsManager {
  select: (properties: string[], options: { multiple: boolean }) => Promise<{ name?: string[]; tel?: string[] }[]>;
}

const manager = () => (navigator as Navigator & { contacts?: ContactsManager }).contacts;

/** The phone's own contact picker (Chrome on Android). The person picks who to share; we get only names and numbers. */
async function pickContacts(): Promise<ParsedSheet | null> {
  const contacts = await manager()!.select(['name', 'tel'], { multiple: true });
  if (!contacts.length) return null;
  return { fileName: 'Phone contacts', headers: ['Name', 'Mobile'], rows: contacts.map((contact) => [contact.name?.[0] ?? '', contact.tel?.[0] ?? '']) };
}

/** Only some phones let a web page ask for contacts. */
pickContacts.supported = () => Boolean(manager()?.select);

/** Where the list comes from. The file is read here in the browser; nothing is sent until the last step. */
export default function FilePicker({ onRead }: { onRead: (sheet: ParsedSheet) => void }) {
  return (
    <SectionCard title="Pick your customer list" description="A file with one customer per row and column titles in the first row, like Name, Mobile, Area.">
      <div className="flex flex-wrap gap-3">
        <SheetButton onRead={onRead} />
        {pickContacts.supported() && (
          <Button size="lg" variant="outline" icon={Contact} onClick={() => pickContacts().then((sheet) => sheet && onRead(sheet), (error: Error) => toast.error(error.message))}>
            From phone contacts
          </Button>
        )}
      </div>
      <p className="mt-4 text-sm text-muted">Up to 2,000 customers at a time. People already saved are found by their mobile number, so nobody is added twice.</p>
    </SectionCard>
  );
}
