import toast from '../../../utils/toast';
import waLink from '../../../utils/wa_link';

interface Sent {
  channel?: string;
  phone?: string;
  /** False when the server has no email set up: the person who invites passes the link on. */
  emailed?: boolean;
  inviteUrl: string;
}

/** After inviting or resending: how the link reaches the person. By phone it is sent from your own WhatsApp. */
export default function inviteToast(who: string, { channel, phone, emailed, inviteUrl }: Sent) {
  if (channel === 'phone' && phone) {
    toast.success(`Invitation ready for ${who}. Send it from your WhatsApp.`, { label: 'Open WhatsApp', onClick: () => window.open(waLink(phone, `Join our store’s app: ${inviteUrl}`), '_blank', 'noopener') });
    return;
  }
  const copy = { label: 'Copy link', onClick: () => void navigator.clipboard.writeText(inviteUrl).then(() => toast.info('Link copied')) };
  if (emailed) toast.success(`Invitation emailed to ${who}`, copy);
  else toast.success(`Invitation ready for ${who}. Copy the link and send it to them.`, copy);
}
