import lineTotal from '@shared/quantity';
import QtyStepper from '../../../components/qty_stepper';
import type CartItem from '../../../types/cart_item';
import Badge from '../../../ui/badge';
import Input from '../../../ui/input';
import formatQty from '../../../utils/format_qty';
import formatRate from '../../../utils/format_rate';
import formatRs from '../../../utils/format_rs';
import parseRate from '../../../utils/parse_rate';

interface CartLineProps {
  line: CartItem;
  onQty: (key: string, qty: number) => void;
  onPrice: (key: string, price: number) => void;
  canChangePrice: boolean;
}

/** One line of the bill. A bargained price belongs to this bill only, never to the product. */
export default function CartLine({ line, onQty, onPrice, canChangePrice }: CartLineProps) {
  const short = line.stock !== undefined && line.qty > line.stock;
  const noPrice = !(line.price > 0);
  const belowCost = !noPrice && line.cost !== undefined && line.price < line.cost;
  return (
    <li className="flex min-w-0 flex-col gap-2 py-3">
      <div className="flex justify-between gap-3">
        <div className="min-w-0">
          <span className="block wrap-break-word text-sm font-semibold leading-5 text-ink"><bdi>{line.name}</bdi></span>
          {line.sizeName && <span className="mt-0.5 block text-xs text-body"><bdi>{line.sizeName}</bdi></span>}
        </div>
        <strong className="shrink-0 text-sm font-semibold tabular-nums text-ink">{formatRs(lineTotal(line))}</strong>
      </div>
      <div className="flex min-w-0 items-center justify-between gap-2">
        {canChangePrice ? (
          // Keyed by its price, so a price set elsewhere shows; while typing it keeps what is typed ("35.").
          <Input
            key={`${line.key}-${line.menuPrice}`}
            inputMode="decimal"
            defaultValue={line.price}
            aria-label={`Price of one ${line.name}`}
            className="field-sizing-content w-18! min-w-18 max-w-36 supports-[field-sizing:content]:w-auto! min-h-9! px-2! py-1! text-sm tabular-nums pointer-fine:min-h-8!"
            onFocus={(event) => event.target.select()}
            onChange={(event) => onPrice(line.key, parseRate(event.currentTarget.value))}
          />
        ) : (
          <span className="text-sm tabular-nums text-body">{formatRate(line.price)}{line.unit && <span className="text-muted"> / {line.unit}</span>}</span>
        )}
        <QtyStepper itemId={line.key} name={line.name} qty={line.qty} unit={line.unit} onChange={onQty} />
      </div>
      {(line.newItem || short || noPrice || belowCost || line.priceOverridden) && (
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
          {line.newItem && <Badge variant="warning">New item</Badge>}
          {line.priceOverridden && <span>Usual price {formatRate(line.menuPrice)}</span>}
          {noPrice && <span className="font-medium text-danger-700">Enter the price</span>}
          {belowCost && <span className="font-medium text-danger-700">Below its cost of {formatRate(line.cost!)}</span>}
          {short && <span className="font-medium text-warning-800">{line.stock! > 0 ? `Only ${formatQty(line.stock!, line.unit)} in stock` : 'None in stock'}</span>}
        </p>
      )}
    </li>
  );
}
