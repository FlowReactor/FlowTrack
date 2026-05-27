import { z } from 'zod'

export const LabelDefinitionSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  scope: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateLabelSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, 'Must be a hex color'),
  scope: z.string().default('global'),
})

export const UpdateLabelSchema = z.object({
  id: z.string(),
  name: z.string().min(1).optional(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  scope: z.string().optional(),
})

export const DropdownOptionSchema = z.object({
  id: z.string(),
  field: z.string(),
  value: z.string(),
  label: z.string(),
  color: z.string().nullable(),
  sortOrder: z.number(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateDropdownOptionSchema = z.object({
  field: z.string(),
  value: z.string().min(1),
  label: z.string().min(1),
  color: z.string().optional(),
})

export type LabelDefinition = z.infer<typeof LabelDefinitionSchema>
export type CreateLabelInput = z.infer<typeof CreateLabelSchema>
export type UpdateLabelInput = z.infer<typeof UpdateLabelSchema>
export type DropdownOption = z.infer<typeof DropdownOptionSchema>
export type CreateDropdownOptionInput = z.infer<typeof CreateDropdownOptionSchema>
