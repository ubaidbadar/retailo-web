import { Link, useNavigate, useSearchParams } from 'react-router';
import AuthCard from '../../components/auth_card';
import AuthForm from '../../components/auth_form';
import GoogleSignIn from '../../components/google_sign_in';
import authApi from '../../config/auth_api';
import useGet from '../../hooks/useGet';
import useAuthStore from '../../store/auth_store';
import type StoreState from '../../types/store_state';
import Button from '../../ui/button';
import Input from '../../ui/input';
import PasswordInput from '../../ui/password_input';
import fieldError from '../../utils/field_error';
import safeNext from '../../utils/safe_next';
import signupSchema from './schema';

/**
 * Create an account. Only two kinds of people can: the owner, once, with the setup code from the server's settings, and
 * people opening an invitation link (`next` is that link). Where the server can send email, a code confirms the address
 * first; otherwise they are signed in at once.
 */
export default function SignupPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const inviteToken = /^\/invite\/([^/?#]+)/.exec(next)?.[1];
  const { data: store } = useGet<StoreState>('/public/store');
  const firstOwner = store?.ready === false && !inviteToken;

  return (
    <AuthCard
      title={firstOwner ? 'Set up your store' : 'Create your account'}
      subtitle={firstOwner ? 'Make the owner’s account first. The store’s details come next.' : inviteToken ? 'Then you can join the store.' : 'Open the link in your invitation to make an account.'}
      footer={
        <>
          Already have an account?{' '}
          <Button as={Link} to={`/login${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} variant="primaryLink">
            Sign in
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {inviteToken && <GoogleSignIn next={next} />}
        <AuthForm
          key={String(firstOwner)}
          schema={signupSchema}
          defaultValues={{ email: params.get('email') ?? '' }}
          submitLabel="Create account"
          busyLabel="Creating your account…"
          onSubmit={({ data: { setupCode, ...account }, onSuccess, onError }) =>
            authApi
              .post('/sign-up/email', { ...account, callbackURL: next }, { headers: { ...(setupCode && { 'x-setup-code': setupCode }), ...(inviteToken && { 'x-invite-token': inviteToken }) } })
              .then((res) => {
                onSuccess('');
                if (res.data.me) {
                  useAuthStore.getState().setMe(res.data.me);
                  navigate(next, { replace: true });
                  return;
                }
                navigate(`/verify-email?email=${encodeURIComponent(account.email)}&next=${encodeURIComponent(next)}`, { replace: true });
              })
              .catch(onError)
          }
          fields={({ register, errors }) => (
            <>
              <Input label="Your name" dir="auto" autoComplete="name" required autoFocus {...register('name')} error={fieldError(errors, 'name')} />
              <Input label="Email" type="email" autoComplete="username" inputMode="email" required {...register('email')} error={fieldError(errors, 'email')} />
              <PasswordInput label="Password (at least 8 characters)" autoComplete="new-password" required {...register('password')} error={fieldError(errors, 'password')} />
              {firstOwner && (
                <div className="flex flex-col gap-1.5">
                  <Input label="Setup code" autoComplete="off" required {...register('setupCode')} error={fieldError(errors, 'setupCode')} />
                  <p className="text-sm text-muted">SETUP_CODE in the server’s settings. Asked only this once.</p>
                </div>
              )}
            </>
          )}
        />
      </div>
    </AuthCard>
  );
}
