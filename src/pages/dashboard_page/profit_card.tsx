import type DashboardStats from '../../types/dashboard_stats';
import NumberList from './number_list';

/** From sales to what is left: without tax, less what the goods cost, less the shop's expenses. */
export default function ProfitCard({ sales, profit }: { sales: number; profit: NonNullable<DashboardStats['profit']> }) {
  const tax = sales - profit.goodsCost - profit.gross;
  return (
    <NumberList
      title="Profit"
      rows={[
        { label: 'Sales', amount: sales },
        ...(tax ? [{ label: 'Tax collected', amount: tax, minus: true }] : []),
        { label: 'What the goods cost', amount: profit.goodsCost, minus: true },
        { label: 'Expenses', amount: profit.expenses, minus: true },
        { label: 'Profit', amount: profit.net, strong: true },
      ]}
      note={profit.uncosted ? `${profit.uncosted === 1 ? 'A product was' : `${profit.uncosted} products were`} sold without a cost, so the real profit is lower. The cost comes from Purchases: once a product is bought there, it counts from the next sale.` : undefined}
    />
  );
}
