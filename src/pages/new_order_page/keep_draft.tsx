import { useEffect, useEffectEvent } from 'react';
import { useWatch } from 'react-hook-form';
import type FormComponentProps from '../../types/form_component_props';
import { DRAFT_BEAT_MS, saveDraft } from '../../utils/bill_draft';

/** Keeps the bill on this device as it is made (see utils/bill_draft). Shows nothing. */
export default function KeepDraft({ control }: Pick<FormComponentProps, 'control'>) {
  const values = useWatch({ control });
  const keep = useEffectEvent(() => saveDraft(values));

  useEffect(() => saveDraft(values), [values]);
  useEffect(() => {
    const timer = window.setInterval(() => keep(), DRAFT_BEAT_MS);
    return () => window.clearInterval(timer);
  }, []);
  return null;
}
