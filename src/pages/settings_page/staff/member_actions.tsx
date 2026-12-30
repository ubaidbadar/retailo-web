import { KeyRound, LockOpen, MoreVertical, Pencil, Trash2, UserCheck, UserX } from 'lucide-react';
import type { AxiosResponse } from 'axios';
import api from '../../../config/api';
import FormDrawer from '../../../components/form_drawer';
import type Role from '../../../types/role';
import type StaffMember from '../../../types/staff_member';
import AlertModal from '../../../ui/alert_modal/modal';
import ConfirmModal from '../../../ui/confirm_modal/modal';
import DropdownMenu from '../../../ui/dropdown_menu';
import IconButton from '../../../ui/icon_button';
import toast from '../../../utils/toast';
import AccessFields from './access_fields';
import accessSchema from './access_schema';
import getAxiosMessage from '../../../utils/get_axios_message';

interface MemberActionsProps {
  member: StaffMember;
  name: string;
  roles: Role[];
  /** Gets the saved member (the server answers with the row as the list shows it). */
  onSaved: (member: StaffMember) => void;
  onRemoved: (id: string) => void;
}

/** The ⋮ of one person: change their access, help with their PIN (never set it for them), suspend or bring back, remove. */
export default function MemberActions({ member, name, roles, onSaved, onRemoved }: MemberActionsProps) {
  const suspended = member.status === 'suspended';
  const change = (request: Promise<AxiosResponse<StaffMember>>, message: string) =>
    request
      .then((res) => {
        onSaved(res.data);
        toast.success(message);
      })
      .catch((err) => toast.error(getAxiosMessage(err)));

  return (
    <FormDrawer
      title={`${name}'s access`}
      schema={accessSchema}
      defaultValues={{ roleIds: member.roleIds, branchScope: member.branchScope, branchIds: member.branchIds }}
      onSave={(values) =>
        api.patch(`/members/${member._id}`, values).then((res) => {
          onSaved(res.data);
          toast.success(`${name}'s access changed. It applies straight away.`);
        })
      }
      fields={(form) => <AccessFields {...form} roles={roles} />}
      component={({ open: changeAccess }) => (
        <ConfirmModal
          title={`Let ${name} work again?`}
          description="They get back the roles they had."
          confirmText="Reactivate"
          onConfirm={() => change(api.post(`/members/${member._id}/activate`), `${name} can work again`)}
          component={({ open: reactivate }) => (
            <AlertModal
              title={`Suspend ${name}?`}
              description="They are signed out of this store at once and cannot work until you reactivate them. Their roles, PIN and history are kept."
              confirmText="Suspend"
              onConfirm={() => change(api.post(`/members/${member._id}/suspend`), `${name} is suspended`)}
              component={({ open: suspend }) => (
                <AlertModal
                  title={`Remove ${name}?`}
                  description="They can no longer work here. Bills they took keep their name. To bring them back, invite them again."
                  confirmText="Remove"
                  onConfirm={() =>
                    api
                      .delete(`/members/${member._id}`)
                      .then(() => {
                        onRemoved(member._id);
                        toast.success(`${name} removed`);
                      })
                      .catch((err) => toast.error(getAxiosMessage(err)))
                  }
                  component={({ open: remove }) => (
                    <DropdownMenu
                      trigger={<IconButton icon={MoreVertical} aria-label={`More for ${name}`} aria-haspopup="menu" />}
                      items={[
                        { label: 'Change access', icon: Pencil, onClick: changeAccess },
                        ...(member.pinLocked ? [{ label: 'Unlock PIN', icon: LockOpen, onClick: () => void change(api.post(`/members/${member._id}/unlock-pin`), `${name}'s PIN works again`) }] : []),
                        ...(member.hasPin ? [{ label: 'Clear PIN', icon: KeyRound, onClick: () => void change(api.post(`/members/${member._id}/clear-pin`), `${name}'s PIN cleared. They can set a new one.`) }] : []),
                        suspended ? { label: 'Reactivate', icon: UserCheck, onClick: reactivate } : { label: 'Suspend', icon: UserX, onClick: suspend },
                        { label: 'Remove', icon: Trash2, danger: true, onClick: remove },
                      ]}
                    />
                  )}
                />
              )}
            />
          )}
        />
      )}
    />
  );
}
