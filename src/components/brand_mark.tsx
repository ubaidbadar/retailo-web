import APP_NAME from '../constants/app_name';
import StoreIcon from '../icons/store_icon';

interface BrandMarkProps {
  /** Text color of the name: text-ink on light backgrounds, text-surface on dark ones. */
  className?: string;
}

/** The app's icon and name. */
export default function BrandMark({ className = 'text-ink' }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <StoreIcon className="size-7 shrink-0" />
      <span className="text-lg font-semibold tracking-tight">{APP_NAME}</span>
    </span>
  );
}
