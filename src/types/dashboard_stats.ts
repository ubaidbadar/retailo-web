/** The numbers of the picked days on Home (`GET /dashboard`). Costs, profit and suppliers only for people who may see them. */
export default interface DashboardStats {
  /** Without cancelled bills and what came back. */
  sales: number;
  returned: number;
  orderCount: number;
  cancelledCount: number;
  cash: number;
  digital: number;
  onKhata: number;
  khataReceived: number;
  newCustomers: number;
  khataTotal: number;
  khataCustomers: number;
  lowStock: number;
  supplierTotal?: number;
  supplierCount?: number;
  stockValue?: number;
  /** Products whose cost nobody has entered. */
  uncosted?: number;
  profit?: { goodsCost: number; gross: number; expenses: number; net: number; uncosted: number };
}
