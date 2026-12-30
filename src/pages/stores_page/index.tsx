import { Plus, Store } from 'lucide-react';
import { Link } from 'react-router';
import AuthCard from '../../components/auth_card';
import EmptyState from '../../components/empty_state';
import useAuthStore from '../../store/auth_store';
import Button from '../../ui/button';
import InvitationsSection from './invitations_section';
import StoreList from './store_list';
import SignedInAs from './signed_in_as';

/** Your stores (from /me) and open invitations: pick where to work, accept an invitation, or make a store. */
export default function StoresPage() {
  const stores = useAuthStore((state) => state.me?.restaurants) ?? [];
  const empty = !stores.length;
  // Someone who works somewhere came from the app and can go back to it.
  const hasWorkplace = useAuthStore((state) => !!state.me?.workplace);

  return (
    <AuthCard
      back={hasWorkplace}
      title={empty ? 'Welcome' : 'Your stores'}
      subtitle={empty ? 'Make your store, or open the invitation link your store sent you.' : 'Pick where to work. You can switch any time from the menu.'}
      footer={<SignedInAs canDelete={!hasWorkplace} />}
    >
      <div className="flex flex-col gap-5">
        {empty && <EmptyState icon={Store} title="No store yet" text="Stores you own or work at show up here." />}
        <InvitationsSection />
        {!empty && <StoreList stores={stores} />}
        {empty && (
          <Button as={Link} to="/onboarding" size="lg" icon={Plus} className="w-full">
            Create a store
          </Button>
        )}
      </div>
    </AuthCard>
  );
}
