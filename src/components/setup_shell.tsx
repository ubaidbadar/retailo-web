import { type ReactNode } from 'react';
import useAuthStore from '../store/auth_store';
import Button from '../ui/button';
import signOut from '../utils/sign_out';
import BrandMark from './brand_mark';

interface SetupShellProps {
  title: string;
  description: string;
  children: ReactNode;
  /** A line under the card, e.g. the link to invitations. */
  footer?: ReactNode;
}

/** The first-run setup: a top bar with the logo and who is signed in, and the form in a card. */
export default function SetupShell({ title, description, children, footer }: SetupShellProps) {
  const email = useAuthStore((state) => state.me?.user.email);
  return (
    <div className="min-h-dvh bg-canvas font-body text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-4 px-4 sm:px-6">
          <BrandMark />
          <div className="flex min-w-0 items-center gap-2">
            {email && <span className="hidden truncate text-sm text-muted sm:block">{email}</span>}
            <Button variant="ghost" size="sm" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
        <section className="rounded-card bg-surface shadow-card">
          <header className="border-b border-border px-5 py-5 sm:px-7">
            <h1 className="text-ink">{title}</h1>
            <p className="mt-1 text-sm text-muted">{description}</p>
          </header>
          {children}
        </section>
        {footer && <p className="mt-4 text-sm text-muted">{footer}</p>}
      </main>
    </div>
  );
}
