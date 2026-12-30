import { useState } from 'react';
import { allowsDecimals } from '@shared/units';
import type FormComponentProps from '../../types/form_component_props';
import type MenuItem from '../../types/menu_item';
import Input from '../../ui/input';
import { coloursOf, packsOf } from '../../utils/colours';
import fieldError from '../../utils/field_error';
import formatQty from '../../utils/format_qty';

/** The count of a product in colours: a row for each colour and a box for each size. */
export default function CountColours({ product, register, errors }: Pick<FormComponentProps, 'register' | 'errors'> & { product: MenuItem }) {
  const [search, setSearch] = useState('');
  const packs = packsOf(product);
  const places = new Map(product.sizes.map((size, index) => [size._id, index]));
  const shown = coloursOf(product).filter((colour) => colour.name.toLowerCase().includes(search.trim().toLowerCase()));
  // Three sizes fit a small phone; more scroll sideways.
  const columns = { gridTemplateColumns: `minmax(4.5rem, 1fr) repeat(${packs.length}, minmax(3.5rem, 4.5rem))` };

  return (
    <>
      <Input
        type="search"
        aria-label="Search colours"
        placeholder="Code or colour"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
      />
      <div className="overflow-x-auto">
        <div className="flex min-w-0 flex-col divide-y divide-border">
          <div aria-hidden="true" className="grid gap-2 pb-2 text-xs font-medium text-muted" style={columns}>
            <span>Colour</span>
            {packs.map((pack) => <span key={pack.name} className="truncate"><bdi>{pack.name || 'How many'}</bdi></span>)}
          </div>
          {shown.map((colour) => (
            <div key={colour.key} className="grid gap-2 py-3" style={columns}>
              <span className="min-w-0 pt-2.5 text-sm font-medium wrap-break-word text-ink"><bdi>{colour.name}</bdi></span>
              {packs.map((pack) => {
                const size = colour.sizes.find((entry) => (entry.pack ?? '') === pack.name);
                if (!size) return <span key={pack.name} />;
                const name = `counted.${places.get(size._id)}`;
                return (
                  <div key={pack.name}>
                    <Input aria-label={`${size.name}, how many`} className="px-2.5!" inputMode={allowsDecimals(product.unit) ? 'decimal' : 'numeric'} {...register(name)} error={fieldError(errors, name)} />
                    <span className="mt-0.5 block text-xs text-muted">now {formatQty(size.stock)}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {!shown.length && <p className="text-sm text-muted">No colour or code like that.</p>}
    </>
  );
}
