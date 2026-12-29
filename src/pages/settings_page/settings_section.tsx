import useWorkplace from '../../hooks/useWorkplace';
import useAuthStore from '../../store/auth_store';
import InvoiceSettingsForm from './invoice_settings_form';
import SettingsForm, { type SettingsFormSectionName } from './settings_form';

export type SettingsSectionName = SettingsFormSectionName | 'customer-receipt';

interface SettingsSectionProps {
  section: SettingsSectionName;
}

export default function SettingsSection({ section }: SettingsSectionProps) {
  const { settings, restaurant } = useWorkplace()!;
  const values = { ...settings, restaurantName: restaurant.name, logo: restaurant.logo };
  const onSaved = useAuthStore.getState().setSettings;
  const key = section === 'restaurant'
    ? JSON.stringify([restaurant._id, restaurant.name, restaurant.logo])
    : section === 'customer-receipt'
        ? JSON.stringify([restaurant._id, settings.receipt ?? {}])
        : JSON.stringify([restaurant._id, settings.taxByPaymentMethod]);

  if (section === 'customer-receipt') {
    return <InvoiceSettingsForm key={key} settings={values} onSaved={onSaved} />;
  }
  return <SettingsForm key={key} settings={values} section={section} onSaved={onSaved} />;
}
