import type DashboardStats from '../../types/dashboard_stats';
import NumberList from './number_list';

/** How the days' bills were paid, and old khata that came in. */
export default function MoneyIn({ stats }: { stats: DashboardStats }) {
  return (
    <NumberList
      title="How customers paid"
      rows={[
        { label: 'Cash', amount: stats.cash },
        { label: 'Card, JazzCash, Easypaisa, bank', amount: stats.digital },
        { label: 'Put on khata', amount: stats.onKhata },
        { label: 'Khata payments received', amount: stats.khataReceived, strong: true },
      ]}
    />
  );
}
