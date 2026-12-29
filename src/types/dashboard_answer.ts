import type { Unit } from '@shared/units';
import type Customer from './customer';
import type DashboardStats from './dashboard_stats';

/** What `GET /dashboard` answers. */
export default interface DashboardAnswer {
  stats: DashboardStats;
  /** What sold most, by money. */
  top: { itemId: string; name: string; sizeName?: string; unit?: Unit; qty: number; sales: number }[];
  /** The top customers who have not bought for 30 days. */
  slipping: Customer[];
  slippingTotal: number;
}
