import { relations } from 'drizzle-orm'
import { clients, contacts } from './clients'
import { projects, requirements } from './projects'
import { clientUpdates, feedback } from './tracking'
import { milestones, workItems } from './work'

export const clientsRelations = relations(clients, ({ many }) => ({
  projects: many(projects),
  contacts: many(contacts),
}))

export const contactsRelations = relations(contacts, ({ one }) => ({
  client: one(clients, { fields: [contacts.clientId], references: [clients.id] }),
}))

export const projectsRelations = relations(projects, ({ one, many }) => ({
  client: one(clients, { fields: [projects.clientId], references: [clients.id] }),
  requirements: many(requirements),
  workItems: many(workItems),
  milestones: many(milestones),
  feedback: many(feedback),
}))

export const requirementsRelations = relations(requirements, ({ one, many }) => ({
  project: one(projects, { fields: [requirements.projectId], references: [projects.id] }),
  milestone: one(milestones, { fields: [requirements.milestoneId], references: [milestones.id] }),
  workItems: many(workItems),
  feedback: many(feedback),
}))

export const milestonesRelations = relations(milestones, ({ one, many }) => ({
  project: one(projects, { fields: [milestones.projectId], references: [projects.id] }),
  workItems: many(workItems),
  requirements: many(requirements),
  feedback: many(feedback),
}))

export const workItemsRelations = relations(workItems, ({ one }) => ({
  project: one(projects, { fields: [workItems.projectId], references: [projects.id] }),
  requirement: one(requirements, { fields: [workItems.requirementId], references: [requirements.id] }),
  milestone: one(milestones, { fields: [workItems.milestoneId], references: [milestones.id] }),
}))

export const feedbackRelations = relations(feedback, ({ one }) => ({
  project: one(projects, { fields: [feedback.projectId], references: [projects.id] }),
  milestone: one(milestones, { fields: [feedback.milestoneId], references: [milestones.id] }),
  requirement: one(requirements, { fields: [feedback.requirementId], references: [requirements.id] }),
}))

export const clientUpdatesRelations = relations(clientUpdates, ({ one }) => ({
  project: one(projects, { fields: [clientUpdates.projectId], references: [projects.id] }),
}))
