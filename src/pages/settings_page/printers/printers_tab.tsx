import { desktopPrintScope } from '../../../utils/desktop_print_connection';
import isDesktop from '../../../utils/is_desktop';
import AgentsCard from './agents_card';
import WindowsPrinters from './windows_printers';

/** In the Windows app, this PC's printers; in a browser, its own printing and the shop's Windows computers. */
export default function PrintersTab() {
  const scope = desktopPrintScope();
  return isDesktop() ? <WindowsPrinters key={scope} scope={scope} /> : <AgentsCard />;
}
