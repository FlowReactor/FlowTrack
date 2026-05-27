import type { ReactNode } from 'react'

interface Props {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {icon && <div className="mb-1 text-muted-foreground/30">{icon}</div>}
      <p className="text-sm text-muted-foreground font-medium">{title}</p>
      {description && <p className="max-w-xs text-xs text-muted-foreground/60">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
