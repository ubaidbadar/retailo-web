/** A bill made without internet, waiting on this device to be sent (store/outbox_store). */
export default interface OutboxItem {
  /** Made on this device: the bill's `clientId`, and its id until it syncs. */
  id: string;
  /** Originating account/workplace: never replay offline changes into another tenant. */
  scope?: { userId: string; restaurantId: string; branchId: string };
  /** Permanent server rejection; retain this bill for staff review instead of silently deleting it. */
  syncIssue?: string;
  method: 'post';
  url: '/orders';
  body?: unknown;
  /** What the person is told if the server refuses it, e.g. "Bill A-3". */
  label: string;
  createdAt: string;
  /** The bill as the lists show it until it syncs. */
  preview?: unknown;
}
