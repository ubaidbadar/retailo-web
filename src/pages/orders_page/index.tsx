import { useSearchParams } from 'react-router';
import { AddLink } from '../../components/add_button';
import Can from '../../components/can';
import DaysFilter, { useDays } from '../../components/days_filter';
import PageHeader from '../../components/page_header';
import SearchInput from '../../components/search_input';
import type { BillFilter } from '../../constants/bill_filters';
import formatDayRange from '../../utils/format_day_range';
import withParam from '../../utils/with_param';
import OrderHistory from './order_history';
import TodayBills from './today_bills';

/** Every bill: today's live, other days' (`from`, `to`) a page at a time. Search and tabs live in the address. */
export default function OrdersPage() {
  const [params, setParams] = useSearchParams();
  const { from, to, today } = useDays();
  const q = params.get('q') ?? '';
  const show = (params.get('show') ?? 'all') as BillFilter;

  return (
    <>
      <PageHeader title="Bills" subtitle={formatDayRange(from, to)}>
        <DaysFilter title="Show bills of" submitLabel="Show bills" />
        <Can permission="orders:create">
          <AddLink className="hidden lg:flex" to="/orders/new">New sale</AddLink>
        </Can>
      </PageHeader>
      <div className="mb-4 lg:max-w-md">
        <SearchInput label="Search by bill number, customer or product" placeholder="Bill number, customer or product" initialValue={q} onSearch={(value) => setParams((prev) => withParam(prev, 'q', value), { replace: true })} delay={300} />
      </div>
      {from === today && to === today ? <TodayBills /> : <OrderHistory key={`${from}_${to}_${q}_${show}`} from={from} to={to} q={q} show={show} />}
    </>
  );
}
