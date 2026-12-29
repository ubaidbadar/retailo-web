import { z } from 'zod';
import { Link } from 'react-router';
import { MessageSquareText } from 'lucide-react';
import api from '../../../config/api';
import SectionCard from '../../../components/section_card';
import WhatsAppPushControls from '../../../components/whatsapp_push_controls';
import SkeletonList from '../../../components/skeleton_list';
import LoadFailed from '../../../components/load_failed';
import useGet from '../../../hooks/useGet';
import useWorkplace from '../../../hooks/useWorkplace';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import Form from '../../../ui/form';
import ConfirmModal from '../../../ui/confirm_modal/modal';
import toast from '../../../utils/toast';
import getAxiosMessage from '../../../utils/get_axios_message';
import WhatsAppSignupButton from '../../../components/whatsapp_signup_button';

type Connection = {
  _id: string; phoneNumberId: string; phoneNumberDisplay: string;
  status: 'connected' | 'disconnected' | 'token_expired' | 'number_pending';
};
type SignupResult = { id: string; phoneNumberId: string; phoneNumberDisplay: string; status: Connection['status'] };
type SignupConfig = { enabled: boolean; appId: string | null; configId: string | null };

function BranchGuard({ config, hasConnection, onConnected }: {
  config: SignupConfig; hasConnection: boolean; onConnected: (result: SignupResult) => void;
}) {
  const workplace = useWorkplace();
  if (!workplace?.branch?._id) return (
    <p role="alert" className="rounded-control bg-warning-50 p-3 text-sm text-warning-800">
      The store's address is missing. Finish the setup first.
    </p>
  );
  return <WhatsAppSignupButton appId={config.appId!} configId={config.configId!} branchId={workplace.branch._id}
    hasConnection={hasConnection} onConnected={onConnected}/>;
}

function SignupSection({ connections, onConnected }: { connections: Connection[]; onConnected: (result: SignupResult) => void }) {
  const { data, loading, error, get } = useGet<SignupConfig>('/whatsapp/signup/config');
  return (
    <SectionCard title="Connect the store's WhatsApp" hideTitleOnMobile
      description="Read and answer customers' messages here, from the store's own WhatsApp Business number.">
      {loading && !data && <SkeletonList rows={3} variant="lines" />}
      {error && !data && <LoadFailed what="WhatsApp signup settings" onRetry={() => get()} />}
      {data && !data.enabled && <p role="alert" className="rounded-control bg-warning-50 p-3 text-sm text-warning-800">
        Connecting a number needs the Meta app's ID on the server first. The README's WhatsApp part says how. Sending receipts from your own WhatsApp works without it.
      </p>}
      {data?.enabled && data.appId && data.configId &&
        <BranchGuard config={data} hasConnection={connections.length > 0} onConnected={onConnected} />}
    </SectionCard>
  );
}

function PendingRegistration({ connection, onRegistered }: {
  connection: Connection; onRegistered: (id: string) => void;
}) {
  return (
    <Form schema={z.object({ pin: z.string().regex(/^\d{6}$/, 'Enter a six-digit PIN') })}
      defaultValues={{ pin: '' }}
      className="mt-3 flex flex-col gap-2"
      onSubmit={({ data, onSuccess, onError }) =>
        api.post(`/whatsapp/connections/${connection._id}/register`, { pin: data.pin })
          .then(() => {
            onRegistered(connection._id);
            onSuccess('Number registered successfully.');
          }).catch(onError)
      }
      component={({ register, errors, loading, message, error }) => (
        <>
          <div className="flex flex-wrap items-end gap-2">
            <Input
              label="Six-digit WhatsApp registration PIN"
              type="password" inputMode="numeric" autoComplete="off" maxLength={6}
              error={errors.pin?.message?.toString()}
              {...register('pin')}
            />
            <Button type="submit" disabled={loading}>{loading ? 'Registering…' : 'Register number'}</Button>
          </div>
          {error && <p role="alert" className="text-sm text-danger-600">{error}</p>}
          {message && <p role="status" className="text-sm text-muted">{message}</p>}
          <p className="text-xs text-muted">Choose and retain the PIN for Meta verification. Do not share it with anyone.</p>
        </>
      )}
    />
  );
}

export default function WhatsAppTab() {
  const { data: connections = [], loading, error, get, update } = useGet<Connection[]>('/whatsapp/connections');
  const activeConnections = connections.filter(connection => connection.status === 'connected');
  const otherConnections = connections.filter(connection =>
    connection.status !== 'connected');

  return (
    <div className="flex flex-col gap-5">
      {loading && !connections.length && <SkeletonList rows={2} variant="lines" />}
      {error && !connections.length && <LoadFailed what="WhatsApp connections" onRetry={() => get()} />}
      {!loading && !error && (
        <>
          {activeConnections.length > 0 ? (
            <SectionCard title="WhatsApp connected" hideTitleOnMobile
              description="Customer messages now arrive in your WhatsApp inbox.">
              <div className="flex flex-col gap-4">
                {activeConnections.map(connection => (
                  <div key={connection._id} className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border p-4">
                    <div>
                      <p className="font-semibold text-ink">{connection.phoneNumberDisplay}</p>
                    </div>
                    <span className="rounded-pill bg-success-50 px-3 py-1 text-sm font-semibold text-success-700">
                      Connected
                    </span>
                    <div className="w-full flex flex-wrap gap-3">
                      <Button as="a"
                        href={`https://wa.me/${connection.phoneNumberDisplay.replace(/\D/g, '')}`}
                        target="_blank" rel="noopener noreferrer" variant="outline">
                        Send test message
                      </Button>
                    </div>
                  </div>
                ))}
                <div className="flex flex-wrap gap-3">
                  <Button as={Link} to="/whatsapp" icon={MessageSquareText}>Open WhatsApp inbox</Button>
                  {activeConnections.map(connection => (
                    <ConfirmModal key={connection._id}
                      title="Disconnect WhatsApp?"
                      description="New messages stop arriving here until you connect the number again."
                      confirmText="Disconnect"
                      confirmVariant="danger"
                      onConfirm={() => api.post('/whatsapp/connections/' + connection._id + '/disconnect')
                        .then(() => {
                          update(rows => rows?.map(row => row._id === connection._id
                            ? { ...row, status: 'disconnected' } : row));
                          toast.success('WhatsApp disconnected');
                        }).catch(err => toast.error(getAxiosMessage(err)))}
                      component={({ open }) => <Button variant="outline" onClick={open}>
                        Disconnect {activeConnections.length > 1 ? connection.phoneNumberDisplay : ''}
                      </Button>}
                    />
                  ))}
                </div>
              </div>
            </SectionCard>
          ) : <SignupSection connections={connections} onConnected={result =>
            update(current => {
              const connection: Connection = { _id: result.id, phoneNumberId: result.phoneNumberId,
                phoneNumberDisplay: result.phoneNumberDisplay, status: result.status };
              const existing = current ?? [];
              return existing.some(row => row._id === connection._id)
                ? existing.map(row => row._id === connection._id ? { ...row, ...connection } : row)
                : [...existing, connection];
            })} />}
          {otherConnections.length > 0 && <SectionCard title="Other WhatsApp numbers">
            <div className="flex flex-col gap-3">
              {otherConnections.map(connection => (
                <div key={connection._id} className="rounded-card border border-border p-4">
                  <p className="font-semibold text-ink">{connection.phoneNumberDisplay}</p>
                  <p className="mt-1 text-sm text-warning-800">
                    {connection.status === 'number_pending' ? 'Registration required' :
                        connection.status === 'token_expired' ? 'Reconnect required' : 'Disconnected'}
                  </p>
                  {connection.status === 'number_pending' ?
                    <PendingRegistration connection={connection} onRegistered={id =>
                      update(rows => rows?.map(row => row._id === id ? { ...row, status: 'connected' } : row))} /> :
                    <p className="mt-2 text-sm text-muted">Connect this number again through Meta.</p>}
                </div>
              ))}
            </div>
          </SectionCard>}
        </>
      )}
      <SectionCard title="New message alerts"
        description="Get notified when customers message you, even if this tab is closed.">
        <WhatsAppPushControls />
      </SectionCard>
    </div>
  );
}
