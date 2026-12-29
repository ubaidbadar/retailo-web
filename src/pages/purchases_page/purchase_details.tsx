import { X } from 'lucide-react';
import lineTotal from '@shared/quantity';
import Can from '../../components/can';
import api from '../../config/api';
import PAYMENT_LABELS from '../../constants/payment_labels';
import type Purchase from '../../types/purchase';
import AlertModal from '../../ui/alert_modal/modal';
import Button from '../../ui/button';
import formatDate from '../../utils/format_date';
import formatQty from '../../utils/format_qty';
import formatRate from '../../utils/format_rate';
import formatRs from '../../utils/format_rs';
import getAxiosMessage from '../../utils/get_axios_message';
import toast from '../../utils/toast';

interface PurchaseDetailsProps {
  purchase: Purchase;
  onChanged: (purchase: Purchase) => void;
}

/** One purchase: what came, what it cost and how much of it was paid. */
export default function PurchaseDetails({ purchase, onChanged }: PurchaseDetailsProps) {
  const cancel = () =>
    api
      .post<Purchase>(`/purchases/${purchase._id}/cancel`)
      .then((res) => {
        onChanged(res.data);
        toast.success(`Purchase #${purchase.number} cancelled`);
      })
      .catch((err) => toast.error(getAxiosMessage(err)));
  const rows = [
    ['Goods', formatRs(purchase.subtotal)],
    ...(purchase.discount ? [['Discount', `− ${formatRs(purchase.discount)}`]] : []),
    ...(purchase.extra ? [['Carriage and other', formatRs(purchase.extra)]] : []),
  ];

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        <span className="block text-base font-semibold text-ink"><bdi>{purchase.supplierName}</bdi></span>
        {[formatDate(purchase.createdAt), purchase.billNo && `Their bill ${purchase.billNo}`, purchase.byName].filter(Boolean).join(' · ')}
        {purchase.note && <span dir="auto" className="block">{purchase.note}</span>}
      </p>
      {purchase.cancelledAt && <p className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700">Cancelled on {formatDate(purchase.cancelledAt)}{purchase.cancelledBy && ` by ${purchase.cancelledBy}`}</p>}
      <ul className="divide-y divide-border border-y border-border text-sm">
        {purchase.items.map((item, index) => (
          <li key={index} className="flex justify-between gap-3 py-2.5">
            <span className="min-w-0">
              <span className="block text-ink"><bdi>{item.name}</bdi></span>
              <span className="block text-muted">{[item.sizeName, `${formatQty(item.qty, item.unit)} at ${formatRate(item.cost)}`].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="shrink-0 tabular-nums text-ink">{formatRs(lineTotal({ price: item.cost, qty: item.qty }))}</span>
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-2 gap-y-1.5 text-sm text-muted">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt>{label}</dt>
            <dd className="text-end tabular-nums text-body">{value}</dd>
          </div>
        ))}
        <dt className="border-t border-border pt-2 text-lg font-semibold text-ink">Total</dt>
        <dd className="border-t border-border pt-2 text-end text-lg font-semibold tabular-nums text-ink">{formatRs(purchase.total)}</dd>
        <dt>Paid{purchase.method && ` by ${PAYMENT_LABELS[purchase.method]}`}</dt>
        <dd className="text-end tabular-nums text-body">{formatRs(purchase.paid)}</dd>
        <dt>On their khata</dt>
        <dd className="text-end tabular-nums text-body">{formatRs(purchase.total - purchase.paid)}</dd>
      </dl>
      {!purchase.cancelledAt && (
        <Can permission="purchases:manage">
          <AlertModal
            title={`Cancel purchase #${purchase.number}?`}
            description={`Its goods are taken out of stock and ${formatRs(purchase.total)} off the supplier's khata.${purchase.paid ? ` The ${formatRs(purchase.paid)} already paid stays with them as an advance.` : ''}`}
            confirmText="Cancel purchase"
            cancelText="Keep it"
            onConfirm={cancel}
            component={({ open }) => <Button variant="danger" icon={X} className="self-start" onClick={open}>Cancel purchase</Button>}
          />
        </Can>
      )}
    </div>
  );
}
