import type { ElementType } from 'react';
import { Plus } from 'lucide-react';
import Button, { type ButtonProps } from '../ui/button';
import { Link, LinkProps } from 'react-router';


/** Adds one more of what the page lists. On a phone it is only the plus; its words are still there for screen readers. */
export default function AddButton<T extends ElementType = 'button'>({ children, ...props }: ButtonProps<T>) {
    return (
        <Button
            icon={Plus}
            {...(props as ButtonProps<T>)}
            className={`[&>svg]:-ml-1 [&>svg]:-mr-0.5 max-sm:w-control max-sm:shrink-0 max-sm:px-0! max-sm:[&>svg]:mx-0 ${props.className ?? ''}`}
        >
            <span className="max-sm:sr-only">{children}</span>
        </Button>
    );
}

export const AddLink = (props: LinkProps) => (
    <AddButton {...props} as={Link} />
)
