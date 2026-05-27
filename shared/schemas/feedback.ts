import { z } from 'zod'
import { InboxItemStatusSchema, InboxItemTypeSchema } from './enums'

export const InboxItemSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  milestoneId: z.string().nullable(),
  requirementId: z.string().nullable(),
  title: z.string(),
  description: z.string().nullable(),
  source: z.string().nullable(),
  rawClientWording: z.string().nullable(),
  clientNote: z.string().nullable(),
  linkedQuestionId: z.string().nullable(),
  type: InboxItemTypeSchema,
  status: InboxItemStatusSchema,
  convertedToRequirementId: z.string().nullable(),
  convertedToWorkItemId: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateInboxItemSchema = z.object({
  projectId: z.string(),
  title: z.string().min(1, 'Title is required'),
  milestoneId: z.string().optional(),
  requirementId: z.string().optional(),
  description: z.string().optional(),
  source: z.string().optional(),
  rawClientWording: z.string().optional(),
  clientNote: z.string().optional(),
  type: InboxItemTypeSchema.optional(),
  status: InboxItemStatusSchema.optional(),
})

export const UpdateInboxItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1).optional(),
  milestoneId: z.string().optional().nullable(),
  requirementId: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  source: z.string().optional().nullable(),
  rawClientWording: z.string().optional().nullable(),
  clientNote: z.string().optional().nullable(),
  linkedQuestionId: z.string().optional().nullable(),
  type: InboxItemTypeSchema.optional(),
  status: InboxItemStatusSchema.optional(),
  convertedToRequirementId: z.string().optional().nullable(),
  convertedToWorkItemId: z.string().optional().nullable(),
})

export type InboxItem = z.infer<typeof InboxItemSchema>
export type CreateInboxItemInput = z.infer<typeof CreateInboxItemSchema>
export type UpdateInboxItemInput = z.infer<typeof UpdateInboxItemSchema>

// Backward-compat aliases (DB table is still named 'feedback')
export type Feedback = InboxItem
export type CreateFeedbackInput = CreateInboxItemInput
export type UpdateFeedbackInput = UpdateInboxItemInput
export const FeedbackSchema = InboxItemSchema
