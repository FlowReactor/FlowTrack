import { Maximize2, Minus, Square, X } from 'lucide-react'
import { useEffect, useState } from 'react'

export function TitleBar() {
  const [maximized, setMaximized] = useState(false)
  const isMac = navigator.platform.toLowerCase().includes('mac')

  useEffect(() => {
    window.api?.['window:isMaximized']?.().then(setMaximized)
  }, [])

  async function handleMaximize() {
    await window.api?.['window:maximize']?.()
    const next = await window.api?.['window:isMaximized']?.() ?? false
    setMaximized(next)
  }

  if (isMac) {
    return (
      <div
        className="h-7 flex shrink-0 items-center border-b border-sidebar-border bg-sidebar px-20"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <span className="mx-auto select-none text-[11px] text-sidebar-subtle font-semibold">FlowTrack</span>
      </div>
    )
  }

  return (
    <div
      className="h-8 flex shrink-0 select-none items-center border-b border-sidebar-border bg-sidebar"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <span className="pl-3 text-[11px] text-sidebar-muted font-bold tracking-tight">FlowTrack</span>
      <div
        className="ml-auto flex"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <button
          onClick={() => window.api?.['window:minimize']?.()}
          className="h-8 w-11 flex items-center justify-center text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={handleMaximize}
          className="h-8 w-11 flex items-center justify-center text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground"
        >
          {maximized ? <Maximize2 className="h-3 w-3" /> : <Square className="h-3 w-3" />}
        </button>
        <button
          onClick={() => window.api?.['window:close']?.()}
          className="h-8 w-11 flex items-center justify-center text-sidebar-muted transition-colors hover:bg-red-600 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
