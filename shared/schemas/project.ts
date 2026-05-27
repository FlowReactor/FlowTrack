import { z } from 'zod'
import { AppModeSchema, ProjectStatusSchema } from './enums'

export const ProjectSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  status: ProjectStatusSchema,
  outline: z.string().nullable(),
  currentMode: AppModeSchema,
  color: z.string().nullable(),
  rootPath: z.string().nullable(),
  currentMilestoneId: z.string().nullable(),
  archivedAt: z.number().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateProjectSchema = z.object({
  clientId: z.string(),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  status: ProjectStatusSchema.optional(),
  outline: z.string().optional(),
  color: z.string().optional(),
})

export const UpdateProjectSchema = z.object({
  id: z.string(),
  name: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  status: ProjectStatusSchema.optional(),
  outline: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  rootPath: z.string().optional().nullable(),
  currentMilestoneId: z.string().optional().nullable(),
  currentMode: AppModeSchema.optional(),
})

export type Project = z.infer<typeof ProjectSchema>
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>
export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>
