import api from '../../../config/api';
import FormDrawer from '../../../components/form_drawer';
import SectionCard from '../../../components/section_card';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import Toggle from '../../../ui/toggle';
import fieldError from '../../../utils/field_error';
import useAuthStore from '../../../store/auth_store';
import toast from '../../../utils/toast';
import TransferTarget from './transfer_target';
import transferSchema from './transfer_schema';

/** Makes someone else the owner of the restaurant. You can stay a co-owner, or become a manager. */
export default function TransferOwnership() {
  return (
    <SectionCard
      title="Transfer ownership"
      description="Make someone else the owner of the store. You can't undo this yourself."
      compactHeader
      action={
      <FormDrawer
        title="Transfer ownership"
        schema={transferSchema}
        defaultValues={{ keepMeAsOwner: true }}
        submitLabel="Transfer"
        onSave={(values) =>
          api
            .post('/restaurant/transfer', values)
            .then((res) => {
              // What you may do here changes with it.
              useAuthStore.getState().setMe(res.data.me);
              toast.success('Ownership transferred');
            })
        }
        fields={({ register, errors }) => (
          <>
            <p className="text-sm text-muted">For your safety this needs a sign-in from the last 10 minutes. If it asks, sign out and in again.</p>
            <TransferTarget register={register} errors={errors} />
            <Toggle label="Keep me as a co-owner" {...register('keepMeAsOwner')} />
            <Input label="Type the store name to confirm" required {...register('confirmName')} error={fieldError(errors, 'confirmName')} />
          </>
        )}
        component={({ open }) => <Button variant="outline" className="shrink-0" onClick={open}>Transfer</Button>}
      />
      }
    />
  );
}
