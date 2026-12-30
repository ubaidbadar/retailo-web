import colourShade from '../utils/colour_shade';

/** A dot of the colour a name speaks of; an empty ring when it speaks of none, so a list stays in line. */
export default function Swatch({ name, className = 'size-4' }: { name: string; className?: string }) {
  const shade = colourShade(name);
  return <span aria-hidden="true" className={`inline-block shrink-0 rounded-full border ${shade ? 'border-ink/20' : 'border-dashed border-border-strong'} ${className}`} style={shade && { backgroundColor: shade.backgroundColor }} />;
}
