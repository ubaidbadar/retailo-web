import { useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router';
import useBackClose, { afterOverlayHistory } from '../hooks/useBackClose';
import ConfirmPanel from '../ui/confirm_modal';

interface LeaveGuardProps {
  /** True while there are changes that would be lost. */
  when: boolean;
}

const nothing = () => {};

/** Asks before unsaved changes are thrown away, whether by a link in the app or by closing the tab. */
export default function LeaveGuard({ when }: LeaveGuardProps) {
  const blocker = useBlocker(when);
  const [leaving, setLeaving] = useState(false);
  // The dialog calls close right after onConfirm, before the state above has changed.
  const confirmed = useRef(false);
  const asking = blocker.state === 'blocked' && !leaving;
  // Back on the question means stay.
  useBackClose(asking, () => blocker.reset?.());

  useEffect(() => {
    if (!when) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [when]);

  if (!asking) return null;

  return (
    <ConfirmPanel
      state="active"
      open={nothing}
      close={() => !confirmed.current && blocker.reset?.()}
      onConfirm={() => {
        confirmed.current = true;
        setLeaving(true);
        // The question's own history entry has to go first, or leaving would only step over it.
        afterOverlayHistory(() => {
          blocker.proceed?.();
          confirmed.current = false;
          setLeaving(false);
        });
      }}
      title="Leave without saving?"
      description="You have changes on this page that are not saved yet. If you leave now they will be lost."
      confirmText="Leave"
      confirmVariant="danger"
      cancelText="Stay and save"
    />
  );
}
