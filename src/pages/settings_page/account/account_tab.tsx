import { Link } from 'react-router';
import Can from '../../../components/can';
import Button from '../../../ui/button';
import BrowserAlertsCard from './browser_alerts_card';
import DeleteAccountCard from './delete_account_card';
import LeaveCard from './leave_card';
import PasswordCard from './password_card';
import PinCard from './pin_card';
import ProfileCard from './profile_card';
import SessionsCard from './sessions_card';

/** Your own account: name, password, POS PIN for this restaurant, alerts in this browser, where you are signed in, leaving, or deleting your account. */
export default function AccountTab() {
  return (
    <div className="flex flex-col gap-6">
      <ProfileCard />
      <PasswordCard />
      <PinCard />
      <Can permission="orders:view">
        <BrowserAlertsCard />
      </Can>
      <SessionsCard />
      <LeaveCard />
      <DeleteAccountCard />
      <Button as={Link} to="/privacy" variant="primaryLink" className="self-start text-sm">
        Privacy policy
      </Button>
    </div>
  );
}
