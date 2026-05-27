import { z } from 'zod'

export const MilestoneSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  dueDate: z.number().nullable(),
  completedAt: z.number().nullable(),
  sortOrder: z.number(),
  taskCount: z.number().optional(),
  completedTaskCount: z.number().optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateMilestoneSchema = z.object({
  projectId: z.string(),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  dueDate: z.number().optional(),
})

export const UpdateMilestoneSchema = z.object({
  id: z.string(),
  name: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  dueDate: z.number().optional().nullable(),
  completedAt: z.number().optional().nullable(),
})

export type Milestone = z.infer<typeof MilestoneSchema>
export type CreateMilestoneInput = z.infer<typeof CreateMilestoneSchema>
export type UpdateMilestoneInput = z.infer<typeof UpdateMilestoneSchema>
