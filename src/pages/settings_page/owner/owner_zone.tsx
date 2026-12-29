import SectionCard from '../../../components/section_card';
import TransferOwnership from './transfer_ownership';

/** Only for the restaurant's owner: hand it to someone else. */
export default function OwnerZone() {
  return (
    <SectionCard title="Owner" description="Only you, as the owner of the store, see this. It needs a sign-in from the last 10 minutes.">
      <TransferOwnership />
    </SectionCard>
  );
}
