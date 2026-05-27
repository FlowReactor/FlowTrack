import { z } from 'zod'

export const ClientUpdateSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  title: z.string(),
  body: z.string(),
  sentAt: z.number().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateClientUpdateSchema = z.object({
  projectId: z.string(),
  title: z.string().default(''),
  body: z.string().default(''),
})

export const UpdateClientUpdateSchema = z.object({
  id: z.string(),
  title: z.string().optional(),
  body: z.string().optional(),
  sentAt: z.number().nullable().optional(),
})

export type ClientUpdate = z.infer<typeof ClientUpdateSchema>
export type CreateClientUpdateInput = z.infer<typeof CreateClientUpdateSchema>
export type UpdateClientUpdateInput = z.infer<typeof UpdateClientUpdateSchema>
