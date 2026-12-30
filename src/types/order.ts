import type AuditEntry from './audit_entry';
import type OrderCancellation from './order_cancellation';
import type OrderCustomerSnapshot from './order_customer_snapshot';
import type OrderItem from './order_item';
import type OrderReturn from './order_return';
import type OrderStatus from './order_status';
import type OrderType from './order_type';
import type PaymentMethod from './payment_method';
import type PaymentStatus from './payment_status';

export default interface Order {
  _id: string;
  /** Server-issued public invoice reference. Absent until the order is saved. */
  verificationCode?: string;
  /** The bill number, one running count. A bill made offline shows a device number like "A-3" until it syncs. */
  dailyToken: number | string;
  /** The branch that took the order. */
  branchId: string;
  customerId?: string;
  /** Customer snapshot; a named walk-in may have no saved id or phone. */
  customer?: OrderCustomerSnapshot;
  type: OrderType;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  taxRate: number;
  tax: number;
  deliveryFee: number;
  total: number;
  /** How the customer paid; on khata, how the part paid now was paid. */
  paymentMethod?: PaymentMethod;
  payments?: { method: PaymentMethod | 'khata'; amount: number }[];
  paymentStatus: PaymentStatus;
  /** Given with this bill beyond its total: a payment on what the customer already owed. */
  khataPaid?: number;
  area?: string;
  address?: string;
  rider?: string;
  /** Name of the person who placed the order. */
  takenBy?: string;
  /** The Pakistan-time day it counts on (YYYY-MM-DD). */
  dayKey?: string;
  /** Set when the order was cancelled: who, when and why. */
  cancellation?: OrderCancellation;
  createdAt: string;
  /** When the server last saved it; the app asks for what changed after it. */
  updatedAt?: string;
  /** When it was made, if that was before it reached the server. */
  placedAt?: string;
  /** Goods that came back, and what was given back for them in all. */
  returns?: OrderReturn[];
  returnedTotal?: number;
  /** Made on the device that took the order (see `utils/own_orders`). */
  clientId?: string;
  /** Taken without internet and still waiting on this device to be sent. */
  pendingSync?: boolean;
  /** Activity and change history of the order. */
  entries?: AuditEntry[];
}
