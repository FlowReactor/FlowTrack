import type { Milestone } from '@shared/types'

export function sortMilestones(milestones: Milestone[]) {
  return [...milestones].sort((a, b) => {
    const byName = a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
    if (byName !== 0)
      return byName
    return a.sortOrder - b.sortOrder
  })
}
