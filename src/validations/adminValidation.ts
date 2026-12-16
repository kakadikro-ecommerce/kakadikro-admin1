import { z } from "zod";

const nameSchema = z
  .string()
  .min(1, "Name is required")
  .regex(/^[A-Za-z\s]+$/, "Full name should contain only letters");

const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Invalid email format");

/** Password rule: special character only (no length / case rules). */
export const passwordSchema = z
  .string()
  .min(1, "Password is required")
  .regex(
    /[^A-Za-z0-9]/,
    "Password must include at least one special character (e.g. @, !, #, $)",
  );

export const adminCreateSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const adminUpdateSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema.optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().trim().min(1, "Current password required"),
  newPassword: passwordSchema,
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Valid email is required")
    .email("Valid email is required"),
  password: z.string().trim().min(1, "Password is required"),
});
