import { ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import Can from '../../components/can';
import type MenuItem from '../../types/menu_item';
import type MenuSize from '../../types/menu_size';
import Button from '../../ui/button';
import Input from '../../ui/input';
import Swatch from '../../ui/swatch';
import { coloursOf, packsOf } from '../../utils/colours';
import formatQty from '../../utils/format_qty';
import formatRate from '../../utils/format_rate';
import packParts from '../../utils/pack_parts';
import { sizeState } from '../../utils/stock_state';
import CountStock from './count_stock';

interface ColourStockProps {
  product: MenuItem;
  /** The colour it was opened from. */
  colour?: string;
  onSaved: (product: MenuItem) => void;
}

/** A long list gets a search box. */
const LONG = 12;
/** A colour that ran out is red only when it is watched: no shop keeps every shade of a card. */
const colorOf = (size: MenuSize) => (size.stock === 0 && !size.minStock ? 'text-muted' : colors[sizeState(size)]);
const colors = { out: 'text-danger-700', low: 'text-warning-800', ok: 'text-ink' };
/** Something on the shelf, or something missing that should be. */
const matters = (size: MenuSize) => size.stock !== 0 || size.minStock > 0;

/**
 * What is on the shelf of each colour, a column for each size, with the usual price above; a colour with another price
 * shows it. Of a long card only the colours in stock are listed, until all are asked for or one is searched.
 */
export default function ColourStock({ product, colour: opened = '', onSaved }: ColourStockProps) {
  const [search, setSearch] = useState(opened);
  const [all, setAll] = useState(false);
  const packs = packsOf(product);
  const colours = coloursOf(product);
  const long = colours.length > LONG;
  const typed = search.trim().toLowerCase();
  const kept = long && !all ? colours.filter((colour) => colour.sizes.some(matters)) : colours;
  const shown = typed ? colours.filter((colour) => colour.name.toLowerCase().includes(typed)) : kept;
  const counted = product.sizes.some(matters);

  return (
    <div className="flex flex-col gap-3">
      {(long || opened) && <Input type="search" aria-label="Search colours" placeholder="Code or colour" value={search} onChange={(event) => setSearch(event.target.value)} />}
      <table className="w-full text-sm">
        <thead className="text-xs text-muted">
          <tr className="align-bottom">
            {/* The names of the sizes stay in view above a long list. */}
            <th scope="col" className="sticky -top-5 z-10 w-full border-b border-border bg-surface py-2 text-start font-normal sm:-top-6">Price (Rs)</th>
            {packs.map((pack) => {
              const { name, measure } = packParts(pack.name);
              return (
                <th key={pack.name} scope="col" className="sticky -top-5 z-10 border-b border-border bg-surface py-2 ps-3 text-end font-normal whitespace-nowrap sm:-top-6">
                  {name && <bdi className="block text-sm font-semibold text-ink">{name}</bdi>}
                  {measure && <bdi className="block">{measure}</bdi>}
                  <span className="block tabular-nums">{formatRate(pack.price).replace(/^Rs\s?/, '')}</span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {shown.map((colour) => (
            <tr key={colour.key} className="border-b border-border last:border-0">
              <th scope="row" className="py-2.5 text-start font-medium text-ink"><span className="flex items-center gap-1.5"><Swatch name={colour.name} className="size-3.5" /><bdi>{colour.name}</bdi></span></th>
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
      {typed && !shown.length && <p className="text-sm text-muted">No colour or code like that.</p>}
      {!typed && !counted && !all && (
        <div className="flex flex-col items-center gap-3 rounded-card bg-sunken px-4 py-6 text-center">
          <p className="text-sm text-body">No stock yet for these {colours.length} colours. Count what is on the shelf, or enter a purchase.</p>
          <Can permission="menu:stock">
            <CountStock product={product} onSaved={onSaved} component={({ open }) => <Button type="button" icon={ClipboardCheck} onClick={open}>Count stock</Button>} />
          </Can>
        </div>
      )}
      {!typed && kept.length < colours.length && (
        <Button type="button" variant="ghost" size="sm" className="self-center" onClick={() => setAll(true)}>Show all {colours.length} colours</Button>
      )}
    </div>
  );
}
