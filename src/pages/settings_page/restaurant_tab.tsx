import useWorkplace from '../../hooks/useWorkplace';
import AddressCard from './branches/address_card';
import TransferOwnership from './owner/transfer_ownership';
import SettingsSection from './settings_section';

/** Restaurant details and owner actions belong together on the Restaurant settings page. */
export default function RestaurantTab() {
  const isPrimaryOwner = useWorkplace()?.isPrimaryOwner;

  return (
    <div className="flex flex-col gap-6">
      <SettingsSection section="restaurant" />
      <AddressCard />
      {isPrimaryOwner && <TransferOwnership />}
    </div>
  );
}
