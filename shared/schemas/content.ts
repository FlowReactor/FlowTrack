import { z } from 'zod'
import { AttachmentTypeSchema } from './enums'

export const AttachmentSchema = z.object({
  id: z.string(),
  entityType: z.string(),
  entityId: z.string(),
  type: AttachmentTypeSchema,
  name: z.string(),
  url: z.string().nullable(),
  filePath: z.string().nullable(),
  mimeType: z.string().nullable(),
  sizeBytes: z.number().nullable(),
  sortOrder: z.number(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const SaveAttachmentSchema = z.object({
  entityType: z.string(),
  entityId: z.string(),
  type: AttachmentTypeSchema,
  name: z.string(),
  sourcePath: z.string().optional(),
  url: z.string().url().optional(),
  mimeType: z.string().optional(),
})

export const SnippetSchema = z.object({
  id: z.string(),
  entityType: z.string(),
  entityId: z.string(),
  title: z.string(),
  content: z.string(),
  language: z.string(),
  sortOrder: z.number(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateSnippetSchema = z.object({
  entityType: z.string(),
  entityId: z.string(),
  title: z.string().min(1),
  content: z.string(),
  language: z.string().optional(),
})

export const UpdateSnippetSchema = z.object({
  id: z.string(),
  title: z.string().min(1).optional(),
  content: z.string().optional(),
  language: z.string().optional(),
})

export const DecisionSchema = z.object({
  id: z.string(),
  entityType: z.string(),
  entityId: z.string(),
  title: z.string(),
  rationale: z.string().nullable(),
  alternatives: z.string().nullable(),
  decidedAt: z.number().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateDecisionSchema = z.object({
  entityType: z.string(),
  entityId: z.string(),
  title: z.string().min(1),
  rationale: z.string().optional(),
  alternatives: z.string().optional(),
  decidedAt: z.number().optional(),
})

export const UpdateDecisionSchema = z.object({
  id: z.string(),
  title: z.string().min(1).optional(),
  rationale: z.string().optional().nullable(),
  alternatives: z.string().optional().nullable(),
  decidedAt: z.number().optional().nullable(),
})

export const LinkSchema = z.object({
  id: z.string(),
  entityType: z.string(),
  entityId: z.string(),
  label: z.string(),
  url: z.string(),
  sortOrder: z.number(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateLinkSchema = z.object({
  entityType: z.string(),
  entityId: z.string(),
  label: z.string().min(1),
  url: z.string().url('Must be a valid URL'),
})

export type Attachment = z.infer<typeof AttachmentSchema>
export type SaveAttachmentInput = z.infer<typeof SaveAttachmentSchema>
export type Snippet = z.infer<typeof SnippetSchema>
export type CreateSnippetInput = z.infer<typeof CreateSnippetSchema>
export type UpdateSnippetInput = z.infer<typeof UpdateSnippetSchema>
export type Decision = z.infer<typeof DecisionSchema>
export type CreateDecisionInput = z.infer<typeof CreateDecisionSchema>
export type UpdateDecisionInput = z.infer<typeof UpdateDecisionSchema>
export type Link = z.infer<typeof LinkSchema>
export type CreateLinkInput = z.infer<typeof CreateLinkSchema>
