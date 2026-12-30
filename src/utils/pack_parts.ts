/** "Quarter 0.91 Ltr" as its name and its measure, for two short lines instead of one that wraps anywhere. */
export default function packParts(name: string): { name: string; measure: string } {
  const [, word, measure] = /^(\D*[^\d\s(])[\s(]+(\d.*?)\)?$/.exec(name.trim()) ?? [];
  return word && measure ? { name: word, measure } : { name, measure: '' };
}
