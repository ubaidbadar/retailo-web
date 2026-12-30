import { Link, useNavigate } from 'react-router';
import LogoField from '../../components/logo_field';
import SetupForm from '../../components/setup_form';
import SetupShell from '../../components/setup_shell';
import Button from '../../ui/button';
import Input from '../../ui/input';
import fieldError from '../../utils/field_error';
import api from '../../config/api';
import useAuthStore from '../../store/auth_store';
import onboardingSchema from './schema';

/** First run: the store's name, logo and address. The server adds the ready roles and makes you the owner. */
export default function OnboardingPage() {
  const navigate = useNavigate();
  return (
    <SetupShell
      title="Your store"
      description="Printed on receipts. You can change all of it later in Settings."
      footer={
        <>
          Joining someone else's store?{' '}
          <Button as={Link} to="/stores" variant="primaryLink">
            See your invitations
          </Button>
        </>
      }
    >
      <SetupForm
        schema={onboardingSchema}
        defaultValues={{ branchName: 'Main shop' }}
        submitLabel="Open the store"
        busyLabel="Setting up…"
        onSubmit={({ data, onSuccess, onError }) =>
          api
            .post('/onboarding', data)
            .then((res) => {
              // The server made it the store this sign-in works in.
              useAuthStore.getState().setMe(res.data.me);
              onSuccess('');
              navigate('/products', { replace: true });
            })
            .catch(onError)
        }
        fields={(props) => (
          <>
            <LogoField {...props} />
            <Input label="Store name" dir="auto" required autoFocus placeholder="e.g. Al Madina Sanitary & Paints" {...props.register('name')} error={fieldError(props.errors, 'name')} />
            <Input label="Shop or market" dir="auto" required {...props.register('branchName')} error={fieldError(props.errors, 'branchName')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Area" dir="auto" placeholder="e.g. Satellite Town" {...props.register('area')} />
              <Input label="City" dir="auto" placeholder="e.g. Sargodha" {...props.register('city')} />
            </div>
            <Input label="Phone (optional)" type="tel" inputMode="tel" {...props.register('phone')} error={fieldError(props.errors, 'phone')} />
            <p className="rounded-control bg-primary-soft px-3 py-2.5 text-sm text-body">
              Three roles are ready for your team: Owner, Manager and Salesman. You can edit them in Settings.
            </p>
          </>
        )}
      />
    </SetupShell>
  );
}
