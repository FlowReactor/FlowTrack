import type { Priority, RequirementStatus } from '@shared/types'

const PRIORITY_CYCLE: Priority[] = ['low', 'medium', 'high', 'critical']
const STATUS_CYCLE: RequirementStatus[] = ['draft', 'defined', 'in_progress', 'done']

export function nextPriority(p: Priority): Priority {
  return PRIORITY_CYCLE[(PRIORITY_CYCLE.indexOf(p) + 1) % PRIORITY_CYCLE.length]
}

export function nextStatus(s: RequirementStatus): RequirementStatus {
  return STATUS_CYCLE[(STATUS_CYCLE.indexOf(s) + 1) % STATUS_CYCLE.length]
}
