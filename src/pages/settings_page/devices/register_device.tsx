import { MonitorSmartphone } from 'lucide-react';
import { useNavigate } from 'react-router';
import FormDrawer from '../../../components/form_drawer';
import api from '../../../config/api';
import authApi from '../../../config/auth_api';
import Button from '../../../ui/button';
import useAuthStore from '../../../store/auth_store';
import toast from '../../../utils/toast';
import DeviceFields from './device_fields';
import deviceSchema from './device_schema';

/**
 * Turns this browser into a shared POS terminal for the branch being worked on, then signs you out of it:
 * the terminal keeps only its own key (an httpOnly cookie), and staff unlock it with their PIN.
 */
export default function RegisterDevice() {
  const navigate = useNavigate();

  return (
      <FormDrawer
        title="Register this terminal"
        schema={deviceSchema}
        defaultValues={{ name: 'Counter 1', idleLockSeconds: 90, lockAfterOrder: false }}
        submitLabel="Register and sign me out"
        onSave={(values) =>
          api
            .post('/devices', values)
            // Your own sign-in must not stay on a shared terminal.
            .then(() => authApi.post('/sign-out'))
            .then(() => {
              // This browser is now a locked terminal: known without asking.
              useAuthStore.getState().setMe(null, true);
              toast.success(`${values.name} is ready. Staff can unlock it with their PIN.`);
              navigate('/pos', { replace: true });
            })
        }
        fields={(form) => <DeviceFields {...form} />}
        component={({ open }) => <Button variant="outline" icon={MonitorSmartphone} onClick={open}>Use this device</Button>}
      />
  );
}
