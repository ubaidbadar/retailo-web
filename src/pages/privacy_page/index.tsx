import BackButton from '../../components/back_button';
import BrandMark from '../../components/brand_mark';
import PUBLISHER from '../../constants/publisher';
import Button from '../../ui/button';
import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from './privacy_sections';

/** The privacy policy. Open to everyone, signed in or not: app stores and Google link straight to it. */
export default function PrivacyPage() {
  return (
    <div className="min-h-dvh bg-canvas font-body text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-1 px-4 sm:px-6">
          <BackButton iconOnly />
          <BrandMark />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <article className="rounded-card bg-surface shadow-card">
          <header className="border-b border-border px-5 py-5 sm:px-7">
            <h1 className="text-ink">Privacy policy</h1>
            <p className="mt-1 text-sm text-muted">Last updated {PRIVACY_UPDATED}</p>
          </header>
          <div className="flex flex-col gap-6 px-5 py-6 text-sm text-body sm:px-7">
            {PRIVACY_SECTIONS.map(({ title, text, points }) => (
              <section key={title}>
                <h2 className="text-heading text-ink">{title}</h2>
                {text && <p className="mt-1">{text}</p>}
                {points && (
                  <ul className="mt-1 list-disc space-y-1 ps-5">
                    {points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            <section>
              <h2 className="text-heading text-ink">Contact us</h2>
              <p className="mt-1">
                Questions about your privacy? Email{' '}
                <Button as="a" href={`mailto:${PUBLISHER.email}`} target="_blank" rel="noreferrer" variant="primaryLink">
                  {PUBLISHER.email}
                </Button>
              </p>
            </section>
          </div>
        </article>
      </main>
    </div>
  );
}
