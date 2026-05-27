import type { Client, Contact, CreateClientInput, CreateContactInput, UpdateClientInput, UpdateContactInput } from './schemas/client'
import type { ClientUpdate, CreateClientUpdateInput, UpdateClientUpdateInput } from './schemas/client_updates'
import type { Attachment, CreateDecisionInput, CreateLinkInput, CreateSnippetInput, Decision, Link, SaveAttachmentInput, Snippet, UpdateDecisionInput, UpdateSnippetInput } from './schemas/content'
import type { AppMode, DeliveryStatus, WorkItemStatus } from './schemas/enums'
import type { WorkItemEvent } from './schemas/events'
import type { CreateInboxItemInput, InboxItem, UpdateInboxItemInput } from './schemas/feedback'
import type { CreateDropdownOptionInput, CreateLabelInput, DropdownOption, LabelDefinition, UpdateLabelInput } from './schemas/label'
import type { CreateMilestoneInput, Milestone, UpdateMilestoneInput } from './schemas/milestone'
import type { BreakdownItem, CreateBreakdownItemInput, CreateQuestionInput, Question, UpdateBreakdownItemInput, UpdateQuestionInput } from './schemas/planning'
import type { CreateProjectInput, Project, UpdateProjectInput } from './schemas/project'
import type { CreateRequirementInput, Requirement, UpdateRequirementInput } from './schemas/requirement'
import type { CreateWorkItemInput, UpdateWorkItemInput, WorkItem } from './schemas/work_item'

export type { Client, Contact, CreateClientInput, CreateContactInput, UpdateClientInput, UpdateContactInput } from './schemas/client'
export type { ClientUpdate, CreateClientUpdateInput, UpdateClientUpdateInput } from './schemas/client_updates'
export type { Attachment, CreateDecisionInput, CreateLinkInput, CreateSnippetInput, Decision, Link, SaveAttachmentInput, Snippet, UpdateDecisionInput, UpdateSnippetInput } from './schemas/content'
export type { AppMode, AttachmentType, BugSeverity, BugStatus, DeliveryStatus, FeedbackStatus, FeedbackType, InboxItemStatus, InboxItemType, Priority, ProjectStatus, QuestionType, RequirementStatus, TaskStatus, WorkItemStatus, WorkItemType } from './schemas/enums'
export type { WorkItemEvent } from './schemas/events'
export type { CreateFeedbackInput, CreateInboxItemInput, Feedback, InboxItem, UpdateFeedbackInput, UpdateInboxItemInput } from './schemas/feedback'
export type { CreateDropdownOptionInput, CreateLabelInput, DropdownOption, LabelDefinition, UpdateLabelInput } from './schemas/label'
export type { CreateMilestoneInput, Milestone, UpdateMilestoneInput } from './schemas/milestone'
export type { BreakdownItem, CreateBreakdownItemInput, CreateQuestionInput, Question, UpdateBreakdownItemInput, UpdateQuestionInput } from './schemas/planning'
export type { CreateProjectInput, Project, UpdateProjectInput } from './schemas/project'
export type { CreateRequirementInput, Requirement, UpdateRequirementInput } from './schemas/requirement'
export type { CreateWorkItemInput, UpdateWorkItemInput, WorkItem } from './schemas/work_item'

export type ID = string

export interface GitStatus {
  branch: string | null
  filesChanged: number
  ahead: number
  behind: number
}

export interface GitCommit {
  sha: string
  shortSha: string
  message: string
  author: string
  date: number
  linkedItemIds: string[]
}

export interface WindowApi {
  // Clients
  'clients:list': () => Promise<Client[]>
  'clients:get': (id: ID) => Promise<Client | null>
  'clients:create': (input: CreateClientInput) => Promise<Client>
  'clients:update': (input: UpdateClientInput) => Promise<Client>
  'clients:archive': (id: ID) => Promise<void>
  'clients:delete': (id: ID) => Promise<void>

  // Contacts
  'contacts:listByClient': (clientId: ID) => Promise<Contact[]>
  'contacts:create': (input: CreateContactInput) => Promise<Contact>
  'contacts:update': (input: UpdateContactInput) => Promise<Contact>
  'contacts:delete': (id: ID) => Promise<void>

  // Projects
  'projects:pickRootFolder': () => Promise<string | null>
  'projects:list': () => Promise<Project[]>
  'projects:listByClient': (clientId: ID) => Promise<Project[]>
  'projects:get': (id: ID) => Promise<Project | null>
  'projects:create': (input: CreateProjectInput) => Promise<Project>
  'projects:update': (input: UpdateProjectInput) => Promise<Project>
  'projects:setMode': (id: ID, mode: AppMode) => Promise<void>
  'projects:archive': (id: ID) => Promise<void>
  'projects:delete': (id: ID) => Promise<void>

  // Requirements
  'requirements:listByProject': (projectId: ID) => Promise<Requirement[]>
  'requirements:get': (id: ID) => Promise<Requirement | null>
  'requirements:create': (input: CreateRequirementInput) => Promise<Requirement>
  'requirements:update': (input: UpdateRequirementInput) => Promise<Requirement>
  'requirements:reorder': (projectId: ID, orderedIds: ID[]) => Promise<void>
  'requirements:delete': (id: ID) => Promise<void>

  // Breakdown Items
  'breakdownItems:listByRequirement': (requirementId: ID) => Promise<BreakdownItem[]>
  'breakdownItems:create': (input: CreateBreakdownItemInput) => Promise<BreakdownItem>
  'breakdownItems:update': (input: UpdateBreakdownItemInput) => Promise<BreakdownItem>
  'breakdownItems:check': (id: ID, isChecked: boolean) => Promise<BreakdownItem>
  'breakdownItems:promote': (id: ID, projectId: ID) => Promise<WorkItem>
  'breakdownItems:reorder': (requirementId: ID, orderedIds: ID[]) => Promise<void>
  'breakdownItems:delete': (id: ID) => Promise<void>

  // Questions
  'questions:listByProject': (projectId: ID) => Promise<Question[]>
  'questions:create': (input: CreateQuestionInput) => Promise<Question>
  'questions:update': (input: UpdateQuestionInput) => Promise<Question>
  'questions:answer': (id: ID, answer: string) => Promise<Question>
  'questions:promoteAnswer': (id: ID, projectId: ID) => Promise<WorkItem>
  'questions:delete': (id: ID) => Promise<void>

  // Work Items
  'workItems:listByProject': (projectId: ID) => Promise<WorkItem[]>
  'workItems:listByRequirement': (requirementId: ID) => Promise<WorkItem[]>
  'workItems:listByMilestone': (milestoneId: ID) => Promise<WorkItem[]>
  'workItems:get': (id: ID) => Promise<WorkItem | null>
  'workItems:create': (input: CreateWorkItemInput) => Promise<WorkItem>
  'workItems:update': (input: UpdateWorkItemInput) => Promise<WorkItem>
  'workItems:moveStatus': (id: ID, status: WorkItemStatus, sortOrder: number) => Promise<void>
  'workItems:reorder': (projectId: ID, status: WorkItemStatus, orderedIds: ID[]) => Promise<void>
  'workItems:bulkSetDelivery': (ids: ID[], deliveryStatus: DeliveryStatus) => Promise<void>
  'workItems:delete': (id: ID) => Promise<void>

  // Work Item Events (activity timeline)
  'workItemEvents:listByItem': (workItemId: ID) => Promise<WorkItemEvent[]>

  // Milestones
  'milestones:listByProject': (projectId: ID) => Promise<Milestone[]>
  'milestones:get': (id: ID) => Promise<Milestone | null>
  'milestones:create': (input: CreateMilestoneInput) => Promise<Milestone>
  'milestones:update': (input: UpdateMilestoneInput) => Promise<Milestone>
  'milestones:complete': (id: ID) => Promise<void>
  'milestones:delete': (id: ID) => Promise<void>

  // Inbox (captures client input)
  'inbox:listByProject': (projectId: ID) => Promise<InboxItem[]>
  'inbox:create': (input: CreateInboxItemInput) => Promise<InboxItem>
  'inbox:update': (input: UpdateInboxItemInput) => Promise<InboxItem>
  'inbox:convertToRequirement': (id: ID, projectId: ID) => Promise<Requirement>
  'inbox:convertToWorkItem': (id: ID, projectId: ID) => Promise<WorkItem>
  'inbox:askQuestion': (id: ID, projectId: ID) => Promise<Question>
  'inbox:delete': (id: ID) => Promise<void>

  // Client Updates (sent reports)
  'clientUpdates:listByProject': (projectId: ID) => Promise<ClientUpdate[]>
  'clientUpdates:create': (input: CreateClientUpdateInput) => Promise<ClientUpdate>
  'clientUpdates:update': (input: UpdateClientUpdateInput) => Promise<ClientUpdate>
  'clientUpdates:markSent': (id: ID) => Promise<ClientUpdate>
  'clientUpdates:delete': (id: ID) => Promise<void>

  // Attachments
  'attachments:listByEntity': (entityType: string, entityId: ID) => Promise<Attachment[]>
  'attachments:save': (input: SaveAttachmentInput) => Promise<Attachment>
  'attachments:saveFromUrl': (input: { entityType: string, entityId: string, url: string }) => Promise<Attachment>
  'attachments:saveBuffer': (input: { entityType: string, entityId: string, name: string, data: string, mimeType: string }) => Promise<Attachment>
  'attachments:getDataUrl': (id: ID) => Promise<string | null>
  'attachments:delete': (id: ID) => Promise<void>
  'attachments:openFile': (id: ID) => Promise<void>
  'attachments:pickFile': () => Promise<string | null>

  // Snippets
  'snippets:listByEntity': (entityType: string, entityId: ID) => Promise<Snippet[]>
  'snippets:create': (input: CreateSnippetInput) => Promise<Snippet>
  'snippets:update': (input: UpdateSnippetInput) => Promise<Snippet>
  'snippets:delete': (id: ID) => Promise<void>

  // Decisions
  'decisions:listByEntity': (entityType: string, entityId: ID) => Promise<Decision[]>
  'decisions:create': (input: CreateDecisionInput) => Promise<Decision>
  'decisions:update': (input: UpdateDecisionInput) => Promise<Decision>
  'decisions:delete': (id: ID) => Promise<void>

  // Links
  'links:listByEntity': (entityType: string, entityId: ID) => Promise<Link[]>
  'links:create': (input: CreateLinkInput) => Promise<Link>
  'links:delete': (id: ID) => Promise<void>
  'links:openExternal': (url: string) => Promise<void>

  // Labels
  'labels:list': () => Promise<LabelDefinition[]>
  'labels:create': (input: CreateLabelInput) => Promise<LabelDefinition>
  'labels:update': (input: UpdateLabelInput) => Promise<LabelDefinition>
  'labels:delete': (id: ID) => Promise<void>

  // Dropdown options
  'dropdowns:listByField': (field: string) => Promise<DropdownOption[]>
  'dropdowns:create': (input: CreateDropdownOptionInput) => Promise<DropdownOption>
  'dropdowns:reorder': (field: string, orderedIds: ID[]) => Promise<void>
  'dropdowns:delete': (id: ID) => Promise<void>

  // Git
  'git:getStatus': (projectId: ID) => Promise<GitStatus | null>
  'git:getLog': (projectId: ID, limit?: number) => Promise<GitCommit[]>

  // System
  'system:getAppVersion': () => Promise<string>
  'system:getDbPath': () => Promise<string>
  'system:exportDb': () => Promise<void>
  'system:importDb': () => Promise<void>

  // Window
  'window:minimize': () => Promise<void>
  'window:maximize': () => Promise<void>
  'window:close': () => Promise<void>
  'window:isMaximized': () => Promise<boolean>
}
