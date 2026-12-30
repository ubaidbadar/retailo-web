import type MenuSize from '../../../types/menu_size';
import type { Shade } from '../../../utils/colour_shade';
import formatQty from '../../../utils/format_qty';
import formatRate from '../../../utils/format_rate';
import packParts from '../../../utils/pack_parts';

interface SizeTilesProps {
  options: MenuSize[];
  picked: string;
  /** The colour they are of, behind the picked one. */
  shade?: Shade;
  onPick: (sizeId: string) => void;
}

/** The sizes of one product or colour, each with its price and what is left. */
export default function SizeTiles({ options, picked, shade, onPick }: SizeTilesProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Size</legend>
      <div className="grid max-h-72 grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-2 overflow-y-auto p-0.5">
        {options.map((size) => {
          const { name, measure } = packParts(size.pack || size.name);
          const on = size._id === picked ? shade : undefined;
          return (
            <label key={size._id} style={on} className="relative flex min-h-16 cursor-pointer flex-col justify-center rounded-control border border-border bg-surface text-ink px-2.5 py-2 hover:bg-sunken has-checked:border-primary has-checked:bg-primary-soft has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
              <input type="radio" name="size" className="sr-only" checked={size._id === picked} onChange={() => onPick(size._id)} />
              <span className="wrap-break-word text-sm font-semibold"><bdi>{name}</bdi></span>
              {measure && <span className={`text-xs ${on ? '' : 'text-muted'}`}><bdi>{measure}</bdi></span>}
              <span className="text-sm tabular-nums whitespace-nowrap">{formatRate(size.price)}</span>
              <span className={`text-xs tabular-nums ${on ? '' : 'text-muted'}`}>{size.stock > 0 ? `${formatQty(size.stock)} left` : 'None left'}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
