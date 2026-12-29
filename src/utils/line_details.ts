import type OrderItem from '../types/order_item';

/** The size or colour of a bill line, or '' for a plain product. */
const lineDetails = (line: Pick<OrderItem, 'sizeName'>) => line.sizeName ?? '';

export default lineDetails;
