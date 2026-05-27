export const qk = {
  clients: {
    all: () => ['clients'] as const,
    detail: (id: string) => ['clients', id] as const,
  },
  contacts: {
    byClient: (clientId: string) => ['contacts', 'client', clientId] as const,
  },
  projects: {
    all: () => ['projects'] as const,
    byClient: (clientId: string) => ['projects', 'client', clientId] as const,
    detail: (id: string) => ['projects', id] as const,
  },
  requirements: {
    byProject: (projectId: string) => ['requirements', 'project', projectId] as const,
  },
  workItems: {
    byProject: (projectId: string) => ['workItems', 'project', projectId] as const,
    byRequirement: (requirementId: string) => ['workItems', 'requirement', requirementId] as const,
    byMilestone: (milestoneId: string) => ['workItems', 'milestone', milestoneId] as const,
    detail: (id: string) => ['workItems', id] as const,
  },
  milestones: {
    byProject: (projectId: string) => ['milestones', 'project', projectId] as const,
  },
  inbox: {
    byProject: (projectId: string) => ['inbox', 'project', projectId] as const,
  },
  clientUpdates: {
    byProject: (projectId: string) => ['clientUpdates', 'project', projectId] as const,
  },
  labels: {
    all: () => ['labels'] as const,
  },
  questions: {
    byProject: (projectId: string) => ['questions', 'project', projectId] as const,
  },
  content: {
    links: (entityType: string, entityId: string) => ['links', entityType, entityId] as const,
    snippets: (entityType: string, entityId: string) => ['snippets', entityType, entityId] as const,
    decisions: (entityType: string, entityId: string) => ['decisions', entityType, entityId] as const,
    attachments: (entityType: string, entityId: string) => ['attachments', entityType, entityId] as const,
    breakdownItems: (requirementId: string) => ['breakdownItems', requirementId] as const,
  },
} as const
