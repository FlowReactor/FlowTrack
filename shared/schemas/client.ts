import { z } from 'zod'

export const ContactSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  isPrimary: z.boolean(),
  name: z.string(),
  title: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  canText: z.boolean(),
  whatsapp: z.boolean(),
  notes: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const ClientSchema = z.object({
  id: z.string(),
  name: z.string(),
  website: z.string().nullable(),
  notes: z.string().nullable(),
  color: z.string().nullable(),
  archivedAt: z.number().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateClientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  website: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  notes: z.string().optional(),
  color: z.string().optional(),
})

export const UpdateClientSchema = z.object({
  id: z.string(),
  name: z.string().min(1).optional(),
  website: z.string().url().optional().or(z.literal('')).nullable(),
  notes: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
})

export const CreateContactSchema = z.object({
  clientId: z.string(),
  isPrimary: z.boolean().default(false),
  name: z.string().min(1, 'Name is required'),
  title: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  canText: z.boolean().default(false),
  whatsapp: z.boolean().default(false),
  notes: z.string().optional(),
})

export const UpdateContactSchema = z.object({
  id: z.string(),
  isPrimary: z.boolean().optional(),
  name: z.string().min(1).optional(),
  title: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal('')).nullable(),
  phone: z.string().optional().nullable(),
  canText: z.boolean().optional(),
  whatsapp: z.boolean().optional(),
  notes: z.string().optional().nullable(),
})

export type Client = z.infer<typeof ClientSchema>
export type Contact = z.infer<typeof ContactSchema>
export type CreateClientInput = z.infer<typeof CreateClientSchema>
export type UpdateClientInput = z.infer<typeof UpdateClientSchema>
export type CreateContactInput = z.infer<typeof CreateContactSchema>
export type UpdateContactInput = z.infer<typeof UpdateContactSchema>
