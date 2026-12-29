import type Order from '../../types/order';
import formatRs from '../../utils/format_rs';
import TimelineEntry from './timeline_entry';
import TimelineRow from './timeline_row';

/** Everything that happened to a bill, oldest first: made, goods returned, cancelled. */
export default function OrderTimeline({ order }: { order: Order }) {
  const created = order.entries?.find((entry) => entry.action === 'order.created');
  return (
    <ol className="flex flex-col">
      <TimelineRow tone="primary" title="Bill made" by={created?.actor ?? { name: order.takenBy, via: 'web' }} at={order.placedAt ?? order.createdAt}>
        {formatRs(order.total)}
      </TimelineRow>
      {order.entries?.filter((entry) => entry !== created).map((entry) => <TimelineEntry key={entry._id} entry={entry} orderAt={order.createdAt} />)}
    </ol>
  );
}
