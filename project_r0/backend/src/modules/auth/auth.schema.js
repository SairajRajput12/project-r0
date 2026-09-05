import z from 'zod';
import constants from '../../shared/constants/enums.js';

export const registerSchema = z.object({
  email: z.string().regex(new RegExp(constants.EMAIL_REGEX), 'Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2).max(50).regex(/^[A-Za-z\s]+$/, 'Name must be letters and spaces only')
});

export const loginSchema = z.object({
  email: z.string().regex(new RegExp(constants.EMAIL_REGEX), 'Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

export default { registerSchema, loginSchema };
