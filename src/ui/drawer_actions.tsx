import { createContext, use, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** The place beside the close button of the drawer around it. */
export const DrawerActionsSlot = createContext<HTMLElement | null>(null);

/** What can be done with the thing a drawer shows, as a ⋮ menu in its header. Used from inside the drawer's content. */
export default function DrawerActions({ children }: { children: ReactNode }) {
  const slot = use(DrawerActionsSlot);
  return slot && createPortal(children, slot);
}
