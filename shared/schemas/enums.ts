import { z } from 'zod'

export const AppModeSchema = z.enum(['plan', 'build', 'ops'])
export const ProjectStatusSchema = z.enum(['active', 'paused', 'completed', 'archived'])
export const RequirementStatusSchema = z.enum(['draft', 'defined', 'in_progress', 'done'])
export const TaskStatusSchema = z.enum(['todo', 'in_progress', 'review', 'done', 'blocked'])
export const PrioritySchema = z.enum(['low', 'medium', 'high', 'critical'])
export const BugSeveritySchema = z.enum(['low', 'medium', 'high', 'critical'])
export const BugStatusSchema = z.enum(['open', 'in_progress', 'resolved', 'wont_fix'])
export const AttachmentTypeSchema = z.enum(['screenshot', 'file', 'link', 'doc'])
export const QuestionTypeSchema = z.enum(['client', 'internal'])

export const WorkItemTypeSchema = z.enum(['task', 'bug', 'change', 'research', 'chore'])
export const WorkItemStatusSchema = z.enum(['todo', 'in_progress', 'review', 'done', 'blocked', 'cancelled'])
export const DeliveryStatusSchema = z.enum(['none', 'ready_for_test', 'testing', 'production', 'reported'])

// Inbox (formerly Feedback)
export const InboxItemTypeSchema = z.enum([
  'change_request',
  'bug_report',
  'question',
  'clarification',
  'new_idea',
  'approval_note',
])
export const InboxItemStatusSchema = z.enum([
  'new',
  'triaging',
  'accepted',
  'waiting_on_client',
  'deferred',
  'converted',
  'closed',
])

// Keep old Feedback names as aliases so existing DB data isn't broken
export const FeedbackTypeSchema = InboxItemTypeSchema
export const FeedbackStatusSchema = InboxItemStatusSchema

export type AppMode = z.infer<typeof AppModeSchema>
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>
export type RequirementStatus = z.infer<typeof RequirementStatusSchema>
export type TaskStatus = z.infer<typeof TaskStatusSchema>
export type Priority = z.infer<typeof PrioritySchema>
export type BugSeverity = z.infer<typeof BugSeveritySchema>
export type BugStatus = z.infer<typeof BugStatusSchema>
export type AttachmentType = z.infer<typeof AttachmentTypeSchema>
export type QuestionType = z.infer<typeof QuestionTypeSchema>
export type InboxItemType = z.infer<typeof InboxItemTypeSchema>
export type InboxItemStatus = z.infer<typeof InboxItemStatusSchema>
export type FeedbackType = InboxItemType
export type FeedbackStatus = InboxItemStatus
export type WorkItemType = z.infer<typeof WorkItemTypeSchema>
export type WorkItemStatus = z.infer<typeof WorkItemStatusSchema>
export type DeliveryStatus = z.infer<typeof DeliveryStatusSchema>
