import { Search } from 'lucide-react';
import { useRef } from 'react';
import Input from '../ui/input';

interface SearchInputProps {
  /** The value to start with, usually from the URL. The box keeps its own text while typing. */
  initialValue: string;
  onSearch: (value: string) => void;
  label: string;
  placeholder?: string;
  delay?: number;
  /** Enter was pressed (a scanner does it after the code). Answer true when it was used, and the box is emptied. */
  onEnter?: (value: string) => boolean;
}

/** Search box that reports after the user pauses typing. Pressing "/" anywhere focuses it. */
export default function SearchInput({ initialValue, onSearch, label, placeholder, delay = 200, onEnter }: SearchInputProps) {
  const timer = useRef<number | undefined>(undefined);

  return (
    <Input
      type="search"
      data-search
      icon={Search}
      aria-label={label}
      placeholder={placeholder ?? label}
      defaultValue={initialValue}
      className="bg-surface"
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || !onEnter) return;
        event.preventDefault();
        window.clearTimeout(timer.current);
        const value = event.currentTarget.value.trim();
        if (value && onEnter(value)) event.currentTarget.value = '';
        else onSearch(value);
      }}
      onChange={(event) => {
        const { value } = event.target;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => onSearch(value.trim()), delay);
      }}
    />
  );
}
