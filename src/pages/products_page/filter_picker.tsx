import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type OverlayProps from '../../types/overlay_props';
import withOverlay from '../../hoc/withOverlay';
import Button from '../../ui/button';
import Modal from '../../ui/modal';

interface FilterPickerPanelProps extends OverlayProps {
  label: string;
  options: { value: string; count: number }[];
  picked: string[];
  onChange: (picked: string[]) => void;
  /** What closing it shows: "Show 3 items". */
  result: string;
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** The choices of one filter, several at once. The list behind follows each tick. */
function FilterPickerPanel({ label, options, picked, onChange, result, ...overlay }: FilterPickerPanelProps) {
  // The address follows a moment later: the tick itself must not wait for it.
  const [ticked, setTicked] = useState(picked);
  const tick = (values: string[]) => {
    setTicked(values);
    onChange(values);
  };
  return (
    <Modal {...overlay} title={label} footer={(close) => <Button size="lg" className="w-full" onClick={close}>{result}</Button>}>
      <ul className="-my-2 divide-y divide-border">
        {options.map(({ value, count }) => {
          const on = ticked.some((entry) => same(entry, value));
          return (
            <li key={value}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3">
                <input type="checkbox" checked={on} onChange={() => tick(on ? ticked.filter((entry) => !same(entry, value)) : [...ticked, value])} className="size-5 shrink-0 accent-primary" />
                <span className="min-w-0 flex-1 font-medium text-ink"><bdi>{value}</bdi></span>
                <span className="text-sm tabular-nums text-muted">{count}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}

const Picker = withOverlay(FilterPickerPanel);

/** One filter as a button: its name, or what is ticked in it. */
export default function FilterPicker(props: Omit<FilterPickerPanelProps, keyof OverlayProps>) {
  const { label, picked } = props;
  const on = picked.length > 0;
  return (
    <Picker
      {...props}
      component={({ open }) => (
        <Button type="button" variant="outline" icon={ChevronDown} iconPosition="right" onClick={open} aria-haspopup="dialog" className={`shrink-0 px-3! ${on ? 'border-primary! bg-primary-soft! text-primary!' : ''}`}>
          {!on ? label : picked.length === 1 ? <><span className="sr-only">{label}: </span><bdi>{picked[0]}</bdi></> : `${label} · ${picked.length}`}
        </Button>
      )}
    />
  );
}
