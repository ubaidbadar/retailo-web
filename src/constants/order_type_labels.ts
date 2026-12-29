import type OrderType from '../types/order_type';

const ORDER_TYPE_LABELS: Record<OrderType, string> = { takeaway: 'Counter', delivery: 'Delivery' };

export default ORDER_TYPE_LABELS;
