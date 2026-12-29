export default interface OrderAlertState {
  whatsappInbox: { status: 'checking' | 'live' | 'offline' | 'paused'; lastSyncedAt: number | null; unreadCount: number };
  /** This browser does not chime for new messages. */
  muted: boolean;
  setMuted: (muted: boolean) => void;
  setWhatsAppInbox: (patch: Partial<OrderAlertState['whatsappInbox']>) => void;
}
