import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import type RestaurantSettings from '@shared/restaurant_settings';
import ORDER_FORM from '../../../constants/order_form';
import ORDER_TOTAL_FIELDS from '../../../constants/order_total_fields';
import type FormComponentProps from '../../../types/form_component_props';
import Button from '../../../ui/button';
import Checkbox from '../../../ui/checkbox';
import formatRs from '../../../utils/format_rs';
import orderTotalsOf from '../../../utils/order_totals_of';
import { setWantsReceipt, wantsReceipt } from '../../../utils/print_receipt_choice';

/**
 * The foot of the bill (the sheet on phones): the total, whether to print, and the button that saves it. On phones it
 * keeps clear of the gesture bar or home indicator and the screen's rounded corners.
 */
export default function PlaceOrderBar({ control, loading, error, taxByPaymentMethod }: FormComponentProps & Pick<RestaurantSettings, 'taxByPaymentMethod'>) {
  const watched = useWatch({ control, name: [...ORDER_TOTAL_FIELDS] });
  const { totals, itemCount } = orderTotalsOf(watched, taxByPaymentMethod);
  const [print, setPrint] = useState(wantsReceipt);

  return (
    <div className="flex shrink-0 flex-col gap-2 border-t border-border bg-surface px-5 pt-3 pb-safe md:py-4">
      {/* Why the server refused it (a price changed, no permission…), right by the button that was pressed. */}
      {error && <p role="alert" className="text-sm font-medium text-danger-700">{error}</p>}
      <Checkbox
        label="Print receipt"
        checked={print}
        onChange={(event) => {
          setPrint(event.target.checked);
          setWantsReceipt(event.target.checked);
        }}
      />
      <div className="flex items-center justify-between gap-3">
        <p aria-live="polite">
          <span className="block text-sm text-muted">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
          <span className="text-xl leading-1 font-bold whitespace-nowrap tabular-nums text-ink">{formatRs(totals.total)}</span>
        </p>
        {/* `form`: on phones this bar is in a bottom sheet, outside the <form> element. */}
        <Button type="submit" form={ORDER_FORM} size="lg" disabled={loading || !itemCount} aria-busy={loading}>
          {loading ? 'Saving…' : 'Save bill'}
        </Button>
      </div>
    </div>
  );
}
