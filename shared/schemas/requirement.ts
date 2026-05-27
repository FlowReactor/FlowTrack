import { z } from 'zod'
import { PrioritySchema, RequirementStatusSchema } from './enums'

export const RequirementSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  outline: z.string().nullable(),
  milestoneId: z.string().nullable(),
  priority: PrioritySchema,
  status: RequirementStatusSchema,
  sortOrder: z.number(),
  parentId: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateRequirementSchema = z.object({
  projectId: z.string(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  outline: z.string().optional(),
  milestoneId: z.string().optional().nullable(),
  priority: PrioritySchema.optional(),
  status: RequirementStatusSchema.optional(),
  parentId: z.string().optional(),
})

export const UpdateRequirementSchema = z.object({
  id: z.string(),
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  outline: z.string().optional().nullable(),
  milestoneId: z.string().optional().nullable(),
  priority: PrioritySchema.optional(),
  status: RequirementStatusSchema.optional(),
  parentId: z.string().optional().nullable(),
})

export type Requirement = z.infer<typeof RequirementSchema>
export type CreateRequirementInput = z.infer<typeof CreateRequirementSchema>
export type UpdateRequirementInput = z.infer<typeof UpdateRequirementSchema>
