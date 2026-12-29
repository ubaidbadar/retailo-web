import { BookOpen, CircleUser, ClipboardList, LayoutDashboard, MessageSquareText, Package, Settings, ShoppingBag, Truck, Users, Wallet } from 'lucide-react';
import type NavLinkItem from '../types/nav_link_item';

/**
 * The app's pages, each for people with its permission. The phone's bottom bar takes the first three someone may open;
 * the rest sit under "More". The sidebar shows them all, without the Account shortcut.
 */
const NAV_LINKS: NavLinkItem[] = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true, permission: 'reports:view' },
  { to: '/orders', label: 'Bills', icon: ClipboardList, permission: 'orders:view' },
  { to: '/products', label: 'Products', icon: Package, permission: 'menu:view' },
  { to: '/customers', label: 'Customers', icon: Users, permission: 'customers:view' },
  { to: '/khata', label: 'Khata', icon: BookOpen, permission: 'customers:view' },
  { to: '/purchases', label: 'Purchases', icon: ShoppingBag, permission: 'purchases:view' },
  { to: '/suppliers', label: 'Suppliers', icon: Truck, permission: 'purchases:view' },
  { to: '/cash', label: 'Cash book', icon: Wallet, permission: 'cash:view' },
  { to: '/whatsapp', label: 'WhatsApp inbox', icon: MessageSquareText, permission: 'orders:view' },
  { to: '/settings', label: 'Settings', icon: Settings, webOnly: true },
  { to: '/settings/account', label: 'Account', icon: CircleUser, webOnly: true },
];

export default NAV_LINKS;
