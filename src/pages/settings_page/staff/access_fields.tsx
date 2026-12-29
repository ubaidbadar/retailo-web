import type FormComponentProps from '../../../types/form_component_props';
import type Role from '../../../types/role';
import RoleChecks from './role_checks';

interface AccessFieldsProps extends FormComponentProps {
  roles: Role[];
}

/** Which roles someone has. Only what you may give yourself can be ticked. */
export default function AccessFields({ roles, ...form }: AccessFieldsProps) {
  return (
    <RoleChecks register={form.register} errors={form.errors} roles={roles} />
  );
}
