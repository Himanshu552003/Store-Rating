const { z } = require('zod');

const ROLES = ['ADMIN', 'USER', 'STORE_OWNER'];

const nameField = z
  .string({ required_error: 'Name is required' })
  .trim()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must not exceed 60 characters');

const emailField = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Please enter a valid email address')
  .max(255, 'Email is too long');

const addressField = z
  .string({ required_error: 'Address is required' })
  .trim()
  .min(1, 'Address is required')
  .max(400, 'Address must not exceed 400 characters');

const passwordField = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(16, 'Password must not exceed 16 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

const signupSchema = z.object({
  name: nameField,
  email: emailField,
  address: addressField,
  password: passwordField,
});

const loginSchema = z.object({
  email: z.string({ required_error: 'Email is required' }).trim().toLowerCase().email('Please enter a valid email address'),
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
});

const changePasswordSchema = z
  .object({
    currentPassword: z.string({ required_error: 'Current password is required' }).min(1, 'Current password is required'),
    newPassword: passwordField,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword'],
  });

const updateProfileSchema = z.object({
  name: nameField,
  address: addressField,
});

const createUserSchema =signupSchema.extend({
  role: z.enum(ROLES, { errorMap: () => ({ message: 'Role must be ADMIN, USER or STORE_OWNER' }) }),
});

// store name only needs to be present, 60 is the column size in the database
const storeNameField = z
  .string({ required_error: 'Store name is required' })
  .trim()
  .min(1, 'Store name is required')
  .max(60, 'Store name must not exceed 60 characters');

const createStoreSchema = z.object({
  name: storeNameField,
  email: emailField,
  address: addressField,
  ownerId: z.number().int().positive().nullable().optional(),
});

const ratingSchema = z.object({
  value: z
    .number({ required_error: 'Rating is required', invalid_type_error: 'Rating must be a number' })
    .int('Rating must be a whole number')
    .min(1, 'Rating must be between 1 and 5')
    .max(5, 'Rating must be between 1 and 5'),
});

module.exports = {
  ROLES,
  signupSchema,
  loginSchema,
  changePasswordSchema,
  updateProfileSchema,
  createUserSchema,
  createStoreSchema,
  ratingSchema,
};
