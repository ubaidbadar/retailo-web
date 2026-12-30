import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import IconButton from './icon_button';

interface CalendarProps {
  /** The picked days as YYYY-MM-DD, both included; the same day twice is that one day. */
  from: string;
  to: string;
  /** The last day that can be picked. */
  max: string;
  onChange: (from: string, to: string) => void;
}

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY = 24 * 60 * 60 * 1000;
const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

// Days are counted in UTC: a YYYY-MM-DD has no time zone of its own.
const keyOf = (time: number) => new Date(time).toISOString().slice(0, 10);
const timeOf = (day: string) => Date.parse(day);
const moveMonth = (month: string, by: number) => keyOf(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + by, 1)).slice(0, 7);
const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayName = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** A month to pick days from: a tap picks a day, a tap on a later one makes it a range, and the next tap starts again. */
export default function Calendar({ from, to, max, onChange }: CalendarProps) {
  const [month, setMonth] = useState(to.slice(0, 7));
  const [shown, setShown] = useState(to);
  // The first tap is in, the next one may end the range.
  const [started, setStarted] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  // Picked somewhere else (a quick pick): show that month.
  if (to !== shown) {
    setShown(to);
    setMonth(to.slice(0, 7));
  }

  const first = timeOf(`${month}-01`);
  const before = (new Date(first).getUTCDay() + 6) % 7;
  const length = (timeOf(`${moveMonth(month, 1)}-01`) - first) / DAY;
  const days = Array.from({ length }, (_, index) => keyOf(first + index * DAY));
  /** The one day Tab stops at; the arrow keys go to the others. */
  const stop = days.includes(to) ? to : days[0];

  const pick = (day: string) => {
    const ends = started && day > from;
    setStarted(!ends);
    onChange(ends ? from : day, day);
  };
  const move = (event: KeyboardEvent<HTMLButtonElement>, day: string) => {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const next = keyOf(timeOf(day) + step * DAY);
    if (next > max) return;
    setMonth(next.slice(0, 7));
    // Once its month is drawn.
    requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus());
  };

  return (
    <div role="group" aria-label="Calendar">
      <div className="mb-1 flex items-center justify-between">
        <IconButton icon={ChevronLeft} aria-label="Month before" onClick={() => setMonth(moveMonth(month, -1))} />
        <p aria-live="polite" className="text-sm font-semibold text-ink">{monthName.format(first)}</p>
        <IconButton icon={ChevronRight} aria-label="Month after" disabled={month >= max.slice(0, 7)} onClick={() => setMonth(moveMonth(month, 1))} />
      </div>
      <div ref={grid} className="grid grid-cols-7 gap-y-0.5 text-center text-sm">
        {WEEK.map((day) => <span key={day} aria-hidden="true" className="pb-1 text-xs text-muted">{day}</span>)}
        {days.map((day, index) => {
          const end = day === from || day === to;
          const inside = day > from && day < to;
          const range = from !== to && (end || inside);
          return (
            <span
              key={day}
              style={index ? undefined : { gridColumnStart: before + 1 }}
              className={range ? `bg-primary-soft ${day === from ? 'rounded-s-pill' : ''} ${day === to ? 'rounded-e-pill' : ''}` : undefined}
            >
              <button
                type="button"
                data-day={day}
                disabled={day > max}
                aria-pressed={end || inside}
                aria-label={dayName.format(timeOf(day))}
                tabIndex={day === stop ? 0 : -1}
                onClick={() => pick(day)}
                onKeyDown={(event) => move(event, day)}
                className={`size-10 cursor-pointer rounded-full tabular-nums disabled:cursor-default disabled:text-muted disabled:opacity-50 ${end ? 'bg-primary font-semibold text-on-primary' : inside ? 'text-primary' : 'text-ink enabled:hover:bg-hover'} ${day === max && !end ? 'font-semibold text-primary' : ''}`}
              >
                {Number(day.slice(8))}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}
