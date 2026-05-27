import { Construction } from 'lucide-react'

export function OpsModePage() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3 px-6 text-center">
      <Construction className="h-10 w-10 text-muted-foreground/30" />
      <p className="text-sm text-muted-foreground font-medium">Operations Mode</p>
      <p className="max-w-xs text-xs text-muted-foreground/60">
        Deployments, runbooks, and incident tracking — coming soon.
      </p>
    </div>
  )
}
