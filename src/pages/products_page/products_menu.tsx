import { Download, MoreVertical, Upload } from 'lucide-react';
import { useNavigate } from 'react-router';
import useCan from '../../hooks/useCan';
import type Menu from '../../types/menu';
import DropdownMenu from '../../ui/dropdown_menu';
import IconButton from '../../ui/icon_button';
import dayKey from '../../utils/day_key';
import { downloadCsv, productRows } from '../../utils/products_csv';
import toast from '../../utils/toast';

/** The ⋮ of the Products page: the whole list in from a file, or out to one. */
export default function ProductsMenu({ menu }: { menu: Menu }) {
  const navigate = useNavigate();
  const canUpdate = useCan('menu:update');
  const save = () => downloadCsv(`products-${dayKey()}.csv`, productRows(menu)).catch(() => toast.error('Could not make the file. Try again.'));
  const items = [
    ...(canUpdate ? [{ label: 'Import products', icon: Upload, onClick: () => navigate('/products/import') }] : []),
    ...(menu.items.some((item) => !item.hidden) ? [{ label: 'Export products', icon: Download, onClick: () => void save() }] : []),
  ];
  return items.length ? <DropdownMenu trigger={<IconButton icon={MoreVertical} aria-label="More for products" aria-haspopup="menu" />} items={items} /> : null;
}
