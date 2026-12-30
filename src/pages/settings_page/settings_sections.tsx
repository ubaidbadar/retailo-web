import type Permission from '@shared/permission';
import { FileText, History, MonitorSmartphone, Palette, Percent, Printer, MessageCircle, ShieldCheck, Store, UserCog, Users, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import AccountTab from './account/account_tab';
import AppearanceTab from './appearance/appearance_tab';
import ActivityCard from './activity/activity_card';
import DevicesCard from './devices/devices_card';
import PrintersTab from './printers/printers_tab';
import RestaurantTab from './restaurant_tab';
import RolesCard from './roles/roles_card';
import SettingsSection from './settings_section';
import StaffTab from './staff/staff_tab';
import WhatsAppTab from './whatsapp/whatsapp_tab';

interface SettingsSectionItem {
  value: string;
  label: string;
  icon: LucideIcon;
  /** The heading above it in the list. */
  group: string;
  /** Short description shown below the page title on phones. */
  mobileSubtitle?: string;
  content: ReactNode;
  permission?: Permission;
}

/** Each settings section, in list order, with the permission it needs; My account is everyone's. */
const SETTINGS_SECTIONS: SettingsSectionItem[] = [
  { value: 'store', label: 'Store', icon: Store, group: 'Store', content: <RestaurantTab />, permission: 'settings:manage' },
  { value: 'customer-receipt', label: 'Receipt', icon: FileText, group: 'Store', mobileSubtitle: 'Choose what appears on receipts. The store name, logo and address are on the Store page.', content: <SettingsSection section="customer-receipt" />, permission: 'settings:manage' },
  { value: 'tax', label: 'Tax', icon: Percent, group: 'Store', content: <SettingsSection section="tax" />, permission: 'settings:manage' },
  { value: 'staff', label: 'Staff', icon: Users, group: 'Team', content: <StaffTab />, permission: 'staff:view' },
  { value: 'roles', label: 'Roles', icon: ShieldCheck, group: 'Team', content: <RolesCard />, permission: 'roles:manage' },
  { value: 'devices', label: 'Shared counters', icon: MonitorSmartphone, group: 'Devices', content: <DevicesCard />, permission: 'devices:manage' },
  { value: 'whatsapp', label: 'WhatsApp connection', icon: MessageCircle, group: 'Devices', content: <WhatsAppTab />, permission: 'devices:manage' },
  { value: 'printers', label: 'Printing', icon: Printer, group: 'Devices', content: <PrintersTab />, permission: 'devices:manage' },
  { value: 'activity', label: 'Activity', icon: History, group: 'Records', content: <ActivityCard />, permission: 'audit:view' },
  { value: 'account', label: 'My account', icon: UserCog, group: 'You', content: <AccountTab /> },
  { value: 'appearance', label: 'Appearance', icon: Palette, group: 'You', content: <AppearanceTab /> },
];


export default SETTINGS_SECTIONS;
