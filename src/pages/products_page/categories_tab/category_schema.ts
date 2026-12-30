import { z } from 'zod';
import { isOwn } from '../../../utils/category_filters';
import requiredText from '../../../utils/required_text';

const filter = z.object({ key: z.string(), label: z.string().trim().max(20, 'Use a shorter name'), on: z.boolean() });

const categorySchema = z.object({
  name: requiredText('Enter the category name').pipe(z.string().max(40)),
  priority: z.coerce.number().int().min(1, 'Priority must be at least 1').max(10000),
  filters: z
    .array(filter)
    .superRefine((list, ctx) => {
      const names = new Set<string>();
      list.forEach(({ key, label }, index) => {
        const name = label.toLowerCase();
        // An own filter left empty was not wanted after all; a built-in one can only be turned off.
        if (!name && !isOwn(key)) ctx.addIssue({ code: 'custom', path: [index, 'label'], message: 'Name it, or turn it off' });
        else if (name && names.has(name)) ctx.addIssue({ code: 'custom', path: [index, 'label'], message: 'Used above' });
        names.add(name);
      });
    })
    .transform((list) => list.filter((entry) => entry.label))
    .optional(),
});

export default categorySchema;
