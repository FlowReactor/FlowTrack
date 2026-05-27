import { z } from 'zod'
import { QuestionTypeSchema } from './enums'

export const BreakdownItemSchema = z.object({
  id: z.string(),
  requirementId: z.string(),
  text: z.string(),
  isChecked: z.boolean(),
  promotedWorkItemId: z.string().nullable(),
  sortOrder: z.number(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateBreakdownItemSchema = z.object({
  requirementId: z.string(),
  text: z.string().min(1),
  sortOrder: z.number().optional(),
})

export const UpdateBreakdownItemSchema = z.object({
  id: z.string(),
  text: z.string().min(1).optional(),
  isChecked: z.boolean().optional(),
})

export const QuestionSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  requirementId: z.string().nullable(),
  inboxItemId: z.string().nullable(),
  questionType: QuestionTypeSchema,
  seqNum: z.number(),
  text: z.string(),
  answer: z.string().nullable(),
  answeredAt: z.number().nullable(),
  promotedWorkItemId: z.string().nullable(),
  sortOrder: z.number(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateQuestionSchema = z.object({
  projectId: z.string(),
  requirementId: z.string().optional(),
  inboxItemId: z.string().optional(),
  questionType: QuestionTypeSchema.optional().default('internal'),
  text: z.string().min(1),
})

export const UpdateQuestionSchema = z.object({
  id: z.string(),
  text: z.string().min(1).optional(),
  requirementId: z.string().nullable().optional(),
  questionType: QuestionTypeSchema.optional(),
})

export type BreakdownItem = z.infer<typeof BreakdownItemSchema>
export type CreateBreakdownItemInput = z.infer<typeof CreateBreakdownItemSchema>
export type UpdateBreakdownItemInput = z.infer<typeof UpdateBreakdownItemSchema>
export type Question = z.infer<typeof QuestionSchema>
export type CreateQuestionInput = z.infer<typeof CreateQuestionSchema>
export type UpdateQuestionInput = z.infer<typeof UpdateQuestionSchema>
