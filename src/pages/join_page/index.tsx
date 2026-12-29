import { Settings2 } from 'lucide-react';
import { Link } from 'react-router';
import AuthCard from '../../components/auth_card';
import LoadFailed from '../../components/load_failed';
import useGet from '../../hooks/useGet';
import type StoreState from '../../types/store_state';
import Button from '../../ui/button';
import Skeleton from '../../ui/skeleton';
import InvitationsSection from './invitations_section';
import SignedInAs from './signed_in_as';

/** Signed in, but working nowhere yet: the owner sets the store up; anyone else joins with their invitation. */
export default function JoinPage() {
  const { data: store, error, get } = useGet<StoreState>('/public/store');
  const name = store?.name ?? 'the store';

  return (
    <AuthCard
      title={!store ? 'One moment' : store.ready ? `Join ${name}` : 'Set up your store'}
      subtitle={!store ? 'Checking the store.' : store.ready ? 'Accept your invitation below, or open the invitation link you were sent.' : 'You are the first one here, so you will be the owner.'}
      footer={<SignedInAs canDelete />}
    >
      {error && !store && <LoadFailed what="the store" onRetry={() => get()} />}
      {!store && !error && <Skeleton className="h-12 w-full rounded-control" />}
      {store && !store.ready && (
        <Button as={Link} to="/onboarding" size="lg" icon={Settings2} className="w-full">
          Set up the store
        </Button>
      )}
      {store?.ready && (
        <div className="flex flex-col gap-5">
          <InvitationsSection />
          <p className="text-sm text-muted">No invitation here? Ask the owner to send one from Settings › Team, to the email you signed in with.</p>
        </div>
      )}
    </AuthCard>
  );
}
