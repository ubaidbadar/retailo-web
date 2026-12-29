import { CloudOff, RefreshCw, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router';
import useOutboxStore from '../../store/outbox_store';
import belongsToCurrentWorkplace from '../../utils/belongs_to_current_workplace';
import WaitingCount from './waiting_count';

/**
 * Never claim that offline work is syncing when the current workplace has
 * rejected changes, or when the only pending work belongs to another account.
 */
export default function SyncStatus() {
  const online = useOutboxStore((state) => state.online);
  const currentCount = useOutboxStore((state) => state.items.filter(belongsToCurrentWorkplace).length);
  const otherCount = useOutboxStore((state) => state.items.filter((item) => !belongsToCurrentWorkplace(item)).length);
  const issue = useOutboxStore((state) => state.items.find((item) => belongsToCurrentWorkplace(item) && item.syncIssue)?.syncIssue);

  if (online && !currentCount && !otherCount) return null;

  if (issue) {
    return (
      <p role="alert" className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-card bg-warning-50 px-3.5 py-2.5 text-sm text-warning-800">
        <AlertTriangle size={16} aria-hidden="true" />
        <span>A bill made offline was refused by the server: {issue}. Open it under Bills to try again or remove it.</span>
        <Link className="font-semibold underline" to="/orders">See bills</Link>
        <WaitingCount />
      </p>
    );
  }
  if (!currentCount && otherCount) {
    return (
      <p role="status" className="mb-4 flex items-center gap-2 rounded-card bg-warning-50 px-3.5 py-2.5 text-sm text-warning-800">
        <AlertTriangle size={16} aria-hidden="true" />
        <span>Bills made by another account are waiting on this device. Sign in to that account to send them.</span>
      </p>
    );
  }

  return (
    <p role="status" className={`mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-card px-3.5 py-2.5 text-sm ${online ? 'bg-primary-soft text-accent-text' : 'bg-warning-50 text-warning-800'}`}>
      {online ? <RefreshCw size={16} aria-hidden="true" /> : <CloudOff size={16} aria-hidden="true" />}
      <span>{online
        ? 'Sending the bills made offline.'
        : 'No internet. You can keep selling; bills are saved on this device and sent later.'}</span>
      <WaitingCount />
      {otherCount > 0 && <span>Bills of another account are also waiting.</span>}
    </p>
  );
}
