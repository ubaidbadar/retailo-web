import withOverlay from '../../../hoc/withOverlay';
import SizePickerPanel from './size_picker_panel';

/** `<SizePicker product search onAdd component={({ open }) => …} />` */
const SizePicker = withOverlay(SizePickerPanel);

export default SizePicker;
