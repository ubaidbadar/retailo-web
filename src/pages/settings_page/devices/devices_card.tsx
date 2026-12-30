import SectionCard from '../../../components/section_card';
import useGet from '../../../hooks/useGet';
import type Device from '../../../types/device';
import DeviceRow from './device_row';
import RegisterDevice from './register_device';
import SkeletonList from '../../../components/skeleton_list';

/** The registered terminals of the branches you manage. Removing one stops it at once. */
export default function DevicesCard() {
  const { data: devices = [], loading, update } = useGet<Device[]>('/devices');
  return (
    <SectionCard title="Shared counters" hideTitleOnMobile description="A computer or tablet the whole team sells on. Each person unlocks it with their own PIN." flush action={<RegisterDevice />}>
      {loading && <SkeletonList rows={2} variant="lines" />}
      {!loading && !devices.length && <p className="px-5 py-4 text-sm text-muted sm:px-6">No shared counters yet.</p>}
      <ul className="divide-y divide-border">
        {devices.map((device) => (
          <DeviceRow
            key={device._id}
            device={device}
            onSaved={(saved) => update((current) => current?.map((item) => (item._id === saved._id ? saved : item)))}
            onRemoved={(id) => update((current) => current?.filter((item) => item._id !== id))}
          />
        ))}
      </ul>
    </SectionCard>
  );
}
