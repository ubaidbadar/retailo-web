import { SlidersHorizontal } from 'lucide-react';
import { useId } from 'react';
import { useSearchParams } from 'react-router';
import { z } from 'zod';
import Chips from '../ui/chips';
import IconButton from '../ui/icon_button';
import dayKey from '../utils/day_key';
import dayPresets from '../utils/day_presets';
import FilterOverlay from './filter_overlay';
import PickDays from './pick_days';

const schema = z
  .object({ days: z.string(), from: z.string(), to: z.string() })
  .refine((data) => data.days !== 'pick' || Boolean(data.from), { path: ['from'], message: 'Pick the first day' })
  .refine((data) => data.days !== 'pick' || Boolean(data.to), { path: ['to'], message: 'Pick the last day' });

/** The picked days live in the address as `from` and `to`; today is left out of it. */
export function useDays() {
  const [params] = useSearchParams();
  const today = dayKey();
  return { from: params.get('from') || today, to: params.get('to') || today, today };
}

/** The Filter button of Home, Bills and the Cash book: quick picks of days, or From and To. */
export default function DaysFilter({ title, submitLabel }: { title: string; submitLabel: string }) {
  const [, setParams] = useSearchParams();
  const id = useId();
  const { from, to, today } = useDays();
  const presets = dayPresets();
  const days = presets.find((preset) => preset.from === from && preset.to === to)?.value ?? 'pick';
  const options = [...presets.map(({ value, label }) => ({ value: value as string, label })), { value: 'pick', label: 'Pick days' }];

  return (
    <FilterOverlay
      anchorId={id}
      title={title}
      schema={schema}
      defaultValues={{ days, from, to }}
      submitLabel={submitLabel}
      onSave={(values) => {
        const preset = presets.find((entry) => entry.value === values.days);
        // Picking a From after To (or the reverse) swaps them.
        const [start, end] = preset ? [preset.from, preset.to] : [values.from, values.to].sort();
        setParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            next.delete('from');
            next.delete('to');
            if (start !== today) next.set('from', start);
            if (end !== today) next.set('to', end);
            return next;
          },
          { replace: true },
        );
      }}
      fields={(form) => (
        <>
          <Chips name="days" label="Days" options={options} value={days} register={form.register} wrap showLabel />
          <PickDays {...form} />
        </>
      )}
      component={({ open }) => <IconButton id={id} icon={SlidersHorizontal} variant="outline" onClick={open} aria-label={days === 'today' ? 'Filter' : 'Filter, days picked'} />}
    />
  );
}
