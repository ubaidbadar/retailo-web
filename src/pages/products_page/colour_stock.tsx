import { useState } from 'react';
import type MenuItem from '../../types/menu_item';
import type MenuSize from '../../types/menu_size';
import Input from '../../ui/input';
import { coloursOf, packsOf } from '../../utils/colours';
import formatQty from '../../utils/format_qty';
import formatRate from '../../utils/format_rate';
import { sizeState } from '../../utils/stock_state';

/** A long list gets a search box. */
const LONG = 12;
/** A colour that ran out is red only when it is watched: no shop keeps every shade of a card. */
const colorOf = (size: MenuSize) => (size.stock === 0 && !size.minStock ? 'text-muted' : colors[sizeState(size)]);
const colors = { out: 'text-danger-700', low: 'text-warning-800', ok: 'text-ink' };

/** What is on the shelf of every colour, a column for each size. The usual price is above; a colour with another shows it. */
export default function ColourStock({ product, colour: opened = '' }: { product: MenuItem; colour?: string }) {
  const [search, setSearch] = useState(opened);
  const packs = packsOf(product);
  const colours = coloursOf(product);
  const shown = colours.filter((colour) => colour.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="flex flex-col gap-3">
      {(colours.length > LONG || opened) && <Input type="search" aria-label="Search colours" placeholder="Code or colour" value={search} onChange={(event) => setSearch(event.target.value)} />}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted">
            <tr className="border-b border-border align-bottom">
              <th scope="col" className="py-2 text-start font-medium">In stock</th>
              {packs.map((pack) => (
                <th key={pack.name} scope="col" className="py-2 ps-3 text-end font-medium">
                  {pack.name && <bdi className="block text-ink">{pack.name}</bdi>}
                  <span className="whitespace-nowrap tabular-nums">{formatRate(pack.price)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((colour) => (
              <tr key={colour.key} className="border-b border-border last:border-0">
                <th scope="row" className="py-2.5 pe-2 text-start font-medium text-ink"><bdi>{colour.name}</bdi></th>
                {packs.map((pack) => {
                  const size = colour.sizes.find((entry) => (entry.pack ?? '') === pack.name);
                  return (
                    <td key={pack.name} className="py-2.5 ps-3 text-end tabular-nums whitespace-nowrap">
                      {size ? <span className={`font-semibold ${colorOf(size)}`}>{formatQty(size.stock)}</span> : <span className="text-muted">–</span>}
                      {size && size.price !== pack.price && <span className="block text-xs text-muted">{formatRate(size.price)}</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!shown.length && <p className="text-sm text-muted">No colour or code like that.</p>}
    </div>
  );
}
