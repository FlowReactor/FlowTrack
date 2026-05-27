import { z } from 'zod'
import { DeliveryStatusSchema, PrioritySchema, WorkItemStatusSchema, WorkItemTypeSchema } from './enums'

export const WorkItemSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  requirementId: z.string().nullable(),
  milestoneId: z.string().nullable(),
  seqNum: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  type: WorkItemTypeSchema,
  status: WorkItemStatusSchema,
  priority: PrioritySchema,
  deliveryStatus: DeliveryStatusSchema,
  estimateHours: z.number().nullable(),
  actualHours: z.number().nullable(),
  dueDate: z.number().nullable(),
  completedAt: z.number().nullable(),
  sortOrder: z.number(),
  labels: z.array(z.string()),
  blockedByWorkItemIds: z.array(z.string()),
  blockedByQuestionIds: z.array(z.string()),
  promotedFromQuestionId: z.string().nullable(),
  // Bug-specific fields (populated when type='bug')
  severity: z.string().nullable(),
  stepsToReproduce: z.string().nullable(),
  reportedBy: z.string().nullable(),
  environment: z.string().nullable(),
  expectedBehavior: z.string().nullable(),
  actualBehavior: z.string().nullable(),
  resolvedAt: z.number().nullable(),
  linkedCommitShas: z.array(z.string()),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const CreateWorkItemSchema = z.object({
  projectId: z.string(),
  title: z.string().min(1, 'Title is required'),
  type: WorkItemTypeSchema.optional(),
  requirementId: z.string().optional(),
  milestoneId: z.string().optional(),
  description: z.string().optional(),
  status: WorkItemStatusSchema.optional(),
  priority: PrioritySchema.optional(),
  deliveryStatus: DeliveryStatusSchema.optional(),
  estimateHours: z.number().positive().optional(),
  dueDate: z.number().optional(),
  labels: z.array(z.string()).optional(),
  promotedFromQuestionId: z.string().optional(),
  // Bug-specific
  severity: z.string().optional(),
  stepsToReproduce: z.string().optional(),
  reportedBy: z.string().optional(),
  environment: z.string().optional(),
  expectedBehavior: z.string().optional(),
  actualBehavior: z.string().optional(),
})

export const UpdateWorkItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1).optional(),
  type: WorkItemTypeSchema.optional(),
  description: z.string().optional().nullable(),
  status: WorkItemStatusSchema.optional(),
  priority: PrioritySchema.optional(),
  deliveryStatus: DeliveryStatusSchema.optional(),
  requirementId: z.string().optional().nullable(),
  milestoneId: z.string().optional().nullable(),
  estimateHours: z.number().positive().optional().nullable(),
  actualHours: z.number().positive().optional().nullable(),
  dueDate: z.number().optional().nullable(),
  completedAt: z.number().optional().nullable(),
  labels: z.array(z.string()).optional(),
  blockedByWorkItemIds: z.array(z.string()).optional(),
  blockedByQuestionIds: z.array(z.string()).optional(),
  // Bug-specific
  severity: z.string().optional().nullable(),
  stepsToReproduce: z.string().optional().nullable(),
  reportedBy: z.string().optional().nullable(),
  environment: z.string().optional().nullable(),
  expectedBehavior: z.string().optional().nullable(),
  actualBehavior: z.string().optional().nullable(),
  resolvedAt: z.number().optional().nullable(),
  linkedCommitShas: z.array(z.string()).optional(),
})

export type WorkItem = z.infer<typeof WorkItemSchema>
export type CreateWorkItemInput = z.infer<typeof CreateWorkItemSchema>
export type UpdateWorkItemInput = z.infer<typeof UpdateWorkItemSchema>
