import { z } from 'zod';
import validator from 'validator';

// Custom validators
const mongoObjectId = z.string().refine(
  (val) => /^[0-9a-fA-F]{24}$/.test(val),
  { message: 'Invalid MongoDB ObjectId' }
);

const sanitizedString = (maxLength: number) =>
  z.string()
    .min(1, 'Field is required')
    .max(maxLength)
    .transform((val) => validator.escape(val.trim()));

const urlString = z.string().refine(
  (val) => validator.isURL(val, { 
    protocols: ['http', 'https'],
    require_protocol: true 
  }),
  { message: 'Invalid URL format' }
);

// Validation schemas
export const createLinkSchema = z.object({
  title: sanitizedString(100),
  url: urlString,
});

export const updateLinkSchema = z.object({
  title: sanitizedString(100).optional(),
  url: urlString.optional(),
  is_active: z.boolean().optional(),
});

export const usernameSchema = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be less than 30 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, hyphens, and underscores')
    .transform((val) => val.toLowerCase().trim()),
});

export const linkIdSchema = z.object({
  linkId: mongoObjectId,
});

export const userSignupSchema = z.object({
  email: z.string().email('Invalid email format').transform((val) => val.toLowerCase().trim()),
  username: usernameSchema.shape.username,
  password: z.string().min(8, 'Password must be at least 8 characters'),
  display_name: sanitizedString(100),
  bio: sanitizedString(500).optional(),
});

export const userLoginSchema = z.object({
  email: z.string().email('Invalid email format').transform((val) => val.toLowerCase().trim()),
  password: z.string().min(1, 'Password is required'),
});

// Validation helper function
export function validateRequest<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  errors?: string[];
} {
  try {
    const validatedData = schema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.issues.map((err: any) =>
        `${err.path.join('.')}: ${err.message}`
      );
      return { success: false, errors };
    }
    return { success: false, errors: ['Validation failed'] };
  }
}

// Sanitization helpers
export const sanitizeInput = {
  username: (input: string): string => 
    validator.escape(input.toLowerCase().trim()),
  
  email: (input: string): string => 
    validator.normalizeEmail(input) || input.toLowerCase().trim(),
  
  string: (input: string, maxLength: number = 1000): string => 
    validator.escape(input.trim().substring(0, maxLength)),
  
  url: (input: string): string => {
    const trimmed = input.trim();
    if (!validator.isURL(trimmed, { protocols: ['http', 'https'], require_protocol: true })) {
      throw new Error('Invalid URL format');
    }
    return trimmed;
  },
};