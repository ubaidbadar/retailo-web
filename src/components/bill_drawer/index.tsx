import type OverlayTrigger from '../../types/overlay_trigger';
import type Order from '../../types/order';
import Drawer from '../../ui/drawer/modal';
import BillBody from './bill_body';

interface BillDrawerProps {
  id: string;
  number: number | string;
  /** The whole bill, when the list already has it. */
  known?: Order;
  component: OverlayTrigger;
}

/** One bill in a drawer: print it, take goods back, cancel it, and see everything that happened to it. */
export default function BillDrawer({ id, number, known, component }: BillDrawerProps) {
  return (
    <Drawer title={`Bill #${number}`} component={component}>
      <BillBody id={id} known={known} />
    </Drawer>
  );
}
