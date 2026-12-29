import SectionCard from '../../../components/section_card';
import api from '../../../config/api';
import useWorkplace from '../../../hooks/useWorkplace';
import useAuthStore from '../../../store/auth_store';
import Form from '../../../ui/form';
import toast from '../../../utils/toast';
import SaveBar from '../save_bar';
import BranchFields from './branch_fields';
import branchSchema from './branch_schema';

/** The store's address and phone, printed on receipts under its name. */
export default function AddressCard() {
  const branch = useWorkplace()?.branch;
  if (!branch) return null;
  const { name, address = '', area = '', city = '', phone = '' } = branch;

  return (
    <Form
      key={JSON.stringify(branch)}
      schema={branchSchema}
      defaultValues={{ name, address, area, city, phone }}
      noValidate
      onSubmit={({ data, onSuccess, onError }) =>
        api
          .patch(`/branches/${branch._id}`, data)
          .then((res) => {
            onSuccess('');
            toast.success('Address saved');
            useAuthStore.getState().setWorkplace({ branch: { _id: branch._id, name: res.data.name, address: res.data.address, area: res.data.area, city: res.data.city, phone: res.data.phone } });
          })
          .catch(onError)
      }
      component={(props) => (
        <SectionCard title="Address and phone" description="Printed on receipts under the store name." footer={<SaveBar control={props.control} loading={props.loading} error={props.error} />}>
          <div className="flex max-w-2xl flex-col gap-4">
            <BranchFields register={props.register} errors={props.errors} />
          </div>
        </SectionCard>
      )}
    />
  );
}
