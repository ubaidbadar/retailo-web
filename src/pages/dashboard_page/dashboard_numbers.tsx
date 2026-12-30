import { Link } from 'react-router';
import LoadFailed from '../../components/load_failed';
import StatCard from '../../components/stat_card';
import useGet from '../../hooks/useGet';
import type DashboardAnswer from '../../types/dashboard_answer';
import Skeleton from '../../ui/skeleton';
import dayKey from '../../utils/day_key';
import formatRs from '../../utils/format_rs';
import MoneyIn from './money_in';
import ProfitCard from './profit_card';
import SlippingList from './slipping_list';
import TopProducts from './top_products';

interface DashboardNumbersProps {
  /** YYYY-MM-DD, both days included. */
  from: string;
  to: string;
}

const linkedStat = 'bg-surface transition-colors -outline-offset-2 hover:bg-sunken';

/** The numbers of the picked days, then what the store holds and is owed right now. */
export default function DashboardNumbers({ from, to }: DashboardNumbersProps) {
  const { data, loading, error, get } = useGet<DashboardAnswer>('/dashboard', { params: { from, to } });
  if (error && data === undefined) return <LoadFailed what="the numbers" onRetry={() => get()} />;
  if (!data || loading) {
    return (
      <div role="status" aria-label="Loading the numbers" className="flex flex-col gap-4 lg:gap-5">
        <Skeleton className="h-24 rounded-card" />
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Skeleton className="h-48 rounded-card" />
          <Skeleton className="h-48 rounded-card" />
        </div>
      </div>
    );
  }
  const { stats } = data;
  const isToday = from === to && to === dayKey();

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <section aria-label="Sales" className="grid grid-cols-2 gap-px overflow-hidden rounded-card bg-border shadow-card lg:grid-cols-4">
        <StatCard label={isToday ? 'Sales today' : 'Sales'} value={formatRs(stats.sales)} hint={stats.returned ? `${formatRs(stats.returned)} came back` : stats.orderCount === 1 ? '1 bill' : `${stats.orderCount} bills`} />
        {stats.profit ? (
          <StatCard label="Profit after expenses" value={formatRs(stats.profit.net)} hint={stats.profit.uncosted ? 'Too high: some costs are missing' : undefined} />
        ) : (
          <StatCard label="Average bill" value={formatRs(stats.orderCount ? stats.sales / stats.orderCount : 0)} />
        )}
        <Link to="/khata" className={linkedStat}>
          <StatCard label="Customers owe" value={formatRs(stats.khataTotal)} hint={stats.khataCustomers === 1 ? '1 customer' : `${stats.khataCustomers} customers`} />
        </Link>
        <Link to="/products?show=low" className={linkedStat}>
          <StatCard label="Low or out of stock" value={stats.lowStock} hint={stats.lowStock === 1 ? 'product' : 'products'} />
        </Link>
        {stats.stockValue !== undefined && (
          <Link to="/products" className={linkedStat}>
            <StatCard label="Stock is worth" value={formatRs(stats.stockValue)} hint={stats.uncosted ? `${stats.uncosted} without a cost` : 'At what it cost'} />
          </Link>
        )}
        {stats.supplierTotal !== undefined && (
          <Link to="/suppliers" className={linkedStat}>
            <StatCard label="You owe suppliers" value={formatRs(stats.supplierTotal)} hint={stats.supplierCount === 1 ? '1 supplier' : `${stats.supplierCount} suppliers`} />
          </Link>
        )}
        <StatCard label="New customers" value={stats.newCustomers} />
        <StatCard label="Cancelled bills" value={stats.cancelledCount} />
      </section>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:gap-5">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          <MoneyIn stats={stats} />
          <TopProducts top={data.top} />
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          {stats.profit && <ProfitCard sales={stats.sales} profit={stats.profit} />}
          <SlippingList customers={data.slipping} total={data.slippingTotal} />
        </div>
      </div>
    </div>
  );
}
