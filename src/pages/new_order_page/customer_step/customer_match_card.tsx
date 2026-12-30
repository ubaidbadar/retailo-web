import { X } from 'lucide-react';
import type Customer from '../../../types/customer';
import IconButton from '../../../ui/icon_button';
import Input from '../../../ui/input';

interface CustomerMatchCardProps {
  customer: Pick<Customer, 'name'>;
  onClear: () => void;
}

/** The picked customer, in a box as tall as the button that picked them, so the bill does not move. */
export default function CustomerMatchCard({ customer, onClear }: CustomerMatchCardProps) {
  return (
    <Input
      label="Customer"
      dir="auto"
      readOnly
      value={customer.name}
      rightElement={<IconButton icon={X} size="sm" aria-label={`Remove ${customer.name}`} onClick={onClear} />}
    />
  );
}
