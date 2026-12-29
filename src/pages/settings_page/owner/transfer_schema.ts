import { z } from 'zod';
import requiredText from '../../../utils/required_text';

const transferSchema = z.object({
  membershipId: requiredText('Pick who gets the store'),
  confirmName: requiredText('Type the store name'),
  keepMeAsOwner: z.boolean().default(true),
});

export default transferSchema;
