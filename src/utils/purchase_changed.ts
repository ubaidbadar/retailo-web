import getCache from '../store/get_cache';
import refreshMenu from './refresh_menu';

/** After goods were bought, a purchase cancelled or a supplier paid: everything that shows them asks again. */
export default function purchaseChanged() {
  getCache.forget('/purchases', '/suppliers', '/dashboard', '/cash');
  refreshMenu(0);
}
