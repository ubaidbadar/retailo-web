import { CalendarDays } from 'lucide-react';
import { useId } from 'react';
import { useWatch } from 'react-hook-form';
import { useSearchParams } from 'react-router';
import { z } from 'zod';
import type FormComponentProps from '../types/form_component_props';
import Calendar from '../ui/calendar';
import Chips from '../ui/chips';
import IconButton from '../ui/icon_button';
import dayKey from '../utils/day_key';
import dayPresets from '../utils/day_presets';
import FilterOverlay from './filter_overlay';

const schema = z.object({ from: z.string(), to: z.string() });

/** The picked days live in the address as `from` and `to`; today is left out of it. */
export function useDays() {
  const [params] = useSearchParams();
  const today = dayKey();
  return { from: params.get('from') || today, to: params.get('to') || today, today };
}

/** The calendar, and quick picks that mark their days on it. */
function DaysFields({ control, setValue }: FormComponentProps) {
  const [from, to] = useWatch({ control, name: ['from', 'to'] }) as string[];
  const presets = dayPresets();
  const change = (start: string, end: string) => {
    setValue('from', start);
    setValue('to', end);
  };
  return (
    <>
      <Chips
        name="days"
        label="Quick picks"
        options={presets.map(({ value, label }) => ({ value: value as string, label }))}
        value={presets.find((preset) => preset.from === from && preset.to === to)?.value ?? ''}
        onChange={(value) => {
          const preset = presets.find((entry) => entry.value === value)!;
          change(preset.from, preset.to);
        }}
        wrapOnDesktop
      />
      <Calendar from={from!} to={to!} max={dayKey()} onChange={change} />
    </>
  );
}

/** The Filter button of Home, Bills and the Cash book: a calendar with a few quick picks. */
export default function DaysFilter({ title, submitLabel }: { title: string; submitLabel: string }) {
  const [, setParams] = useSearchParams();
  const id = useId();
  const { from, to, today } = useDays();

  return (
    <FilterOverlay
      anchorId={id}
      title={title}
      schema={schema}
      defaultValues={{ from, to }}
      submitLabel={submitLabel}
      onSave={({ from: start, to: end }) =>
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
        )
      }
      fields={(form) => <DaysFields {...form} />}
      component={({ open }) => <IconButton id={id} icon={CalendarDays} variant="outline" onClick={open} aria-label={from === today && to === today ? 'Pick days' : 'Pick days, days picked'} />}
    />
  );
}
