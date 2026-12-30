import { DetailedHTMLProps, LabelHTMLAttributes } from 'react';
import FieldError from './field_error';

interface FieldShellProps extends DetailedHTMLProps<LabelHTMLAttributes<HTMLLabelElement>, HTMLLabelElement> {
  label?: string;
  required?: boolean;
  error?: string;
}

/**
 * A field with its label inside: in the middle while the box is empty, on its top edge once it is used or filled
 * (`.field` in index.css). The box keeps one height, so a form does not move and needs no line for its labels.
 */
export default function FieldShell({ label, required, error, children, className, ...props }: FieldShellProps) {
  return (
    <label className={`flex flex-col gap-1.5 ${className || ''}`} {...props}>
      <span className={label ? 'field relative block' : 'block'}>
        {children}
        {label && (
          <span className="field-label">
            {label}
            {required && (
              <span className="ms-0.5 text-danger-700" aria-hidden="true">*</span>
            )}
          </span>
        )}
      </span>
      <FieldError>{error}</FieldError>
    </label>
  );
}
