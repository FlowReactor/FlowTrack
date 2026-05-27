import { z } from 'zod'

export const WorkItemEventSchema = z.object({
  id: z.string(),
  workItemId: z.string(),
  type: z.enum(['created', 'status_changed', 'delivery_changed', 'attachment_added']),
  fromValue: z.string().nullable(),
  toValue: z.string().nullable(),
  note: z.string().nullable(),
  createdAt: z.number(),
})

export type WorkItemEvent = z.infer<typeof WorkItemEventSchema>
