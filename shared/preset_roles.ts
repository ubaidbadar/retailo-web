import type Permission from './permission';

/** The roles the store starts with. Owner can do everything and is never edited; the others can be reset to these. */
const PRESET_ROLES: { key: string; name: string; permissions: Permission[] }[] = [
  { key: 'owner', name: 'Owner', permissions: [] },
  {
    key: 'manager',
    name: 'Manager',
    permissions: [
      'orders:view', 'orders:create', 'orders:discount', 'orders:return', 'orders:cancel',
      'menu:view', 'menu:quick_add', 'menu:update', 'menu:stock', 'menu:cost',
      'purchases:view', 'purchases:manage', 'purchases:pay',
      'customers:view', 'customers:manage', 'customers:khata', 'customers:import',
      'cash:view', 'cash:manage', 'reports:view',
      'staff:view', 'staff:invite', 'devices:manage',
    ],
  },
  {
    key: 'salesman',
    name: 'Salesman',
    permissions: ['orders:view', 'orders:create', 'menu:view', 'menu:quick_add', 'customers:view', 'customers:manage', 'customers:khata'],
  },
];

export default PRESET_ROLES;
