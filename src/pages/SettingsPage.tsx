import { Download, Upload } from 'lucide-react'
import { useState } from 'react'
import { LabelEditor } from '@/components/settings/LabelEditor'

type Tab = 'labels' | 'about'

const TABS: { id: Tab, label: string }[] = [
  { id: 'labels', label: 'Labels' },
  { id: 'about', label: 'About' },
]

function AboutTab() {
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  const [confirmingImport, setConfirmingImport] = useState(false)

  async function handleExport() {
    setExporting(true)
    try {
      await window.api['system:exportDb']()
    }
    finally {
      setExporting(false)
    }
  }

  async function handleImport() {
    setConfirmingImport(false)
    setImporting(true)
    try {
      await window.api['system:importDb']()
    }
    finally {
      setImporting(false)
    }
  }

  return (
    <div className="max-w-md space-y-6">
      <div>
        <h2 className="text-sm font-semibold">FlowTrack</h2>
        <p className="mt-1 text-xs text-muted-foreground">Local-first project management for solo devs and small teams.</p>
      </div>
      <div className="border rounded-lg bg-card px-4 py-3 space-y-2">
        <Row label="Version" value="0.1.0" />
        <Row label="Storage" value="SQLite — local only" />
      </div>
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Database</h3>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-1.5 border border-border/60 rounded-md bg-card px-3 py-2 text-xs transition-colors hover:bg-muted/60 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Exporting…' : 'Export backup'}
          </button>
          <button
            onClick={() => setConfirmingImport(true)}
            disabled={importing}
            className="flex items-center gap-1.5 border border-amber-500/20 border-border/60 rounded-md bg-card px-3 py-2 text-xs text-amber-400 transition-colors hover:bg-muted/60 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            {importing ? 'Importing…' : 'Restore backup'}
          </button>
        </div>
        <p className="text-[11px] text-muted-foreground/50">Restoring will replace all data and restart the app.</p>
        {confirmingImport && (
          <div className="border border-amber-500/30 rounded-lg bg-amber-500/5 p-3 space-y-3">
            <p className="text-xs text-amber-300">Restore this backup and replace all current data?</p>
            <div className="flex gap-2">
              <button
                onClick={handleImport}
                disabled={importing}
                className="rounded bg-amber-500 px-3 py-1.5 text-xs text-black transition-colors hover:bg-amber-400 disabled:opacity-50"
              >
                Restore backup
              </button>
              <button
                onClick={() => setConfirmingImport(false)}
                disabled={importing}
                className="border border-border/60 rounded px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-xs font-mono">{value}</span>
    </div>
  )
}

export function SettingsPage() {
  const [tab, setTab] = useState<Tab>('labels')

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-6 py-8 space-y-6">
        <h1 className="text-xl font-semibold">Settings</h1>

        <div className="flex items-center gap-1 border-b border-border/40 pb-0">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`border-b-2 px-4 py-2 text-sm transition-colors -mb-px ${tab === t.id ? 'border-primary text-foreground font-medium' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div>
          {tab === 'labels' && <LabelEditor />}
          {tab === 'about' && <AboutTab />}
        </div>
      </div>
    </div>
  )
}
