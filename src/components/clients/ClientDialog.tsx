import type { Client, Contact } from '@shared/types'
import { useForm } from '@tanstack/react-form'
import { Plus, Star, Trash2 } from 'lucide-react'
import { useLayoutEffect, useReducer } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { useCreateClient, useUpdateClient } from '@/hooks/useClients'
import { useContacts, useCreateContact, useDeleteContact, useUpdateContact } from '@/hooks/useContacts'
import { replaceReducer } from '@/lib/reducers'
import { cn } from '@/lib/utils'

const COLOR_PRESETS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6']

interface Props {
  open: boolean
  client?: Client
  onClose: () => void
}

interface ContactDraft {
  localId: string
  id?: string
  name: string
  title: string
  email: string
  phone: string
  canText: boolean
  whatsapp: boolean
  notes: string
  isPrimary: boolean
  _deleted?: boolean
}

function contactToState(c: Contact): ContactDraft {
  return {
    localId: c.id,
    id: c.id,
    name: c.name,
    title: c.title ?? '',
    email: c.email ?? '',
    phone: c.phone ?? '',
    canText: c.canText,
    whatsapp: c.whatsapp,
    notes: c.notes ?? '',
    isPrimary: c.isPrimary,
  }
}

function blankContact(isPrimary = false): ContactDraft {
  return { localId: crypto.randomUUID(), name: '', title: '', email: '', phone: '', canText: false, whatsapp: false, notes: '', isPrimary }
}

export function ClientDialog({ open, client, onClose }: Props) {
  const isEdit = !!client
  const createClient = useCreateClient()
  const updateClient = useUpdateClient()
  const { data: existingContacts = [] } = useContacts(client?.id)
  const createContactMut = useCreateContact()
  const updateContactMut = useUpdateContact()
  const deleteContactMut = useDeleteContact()

  const [contacts, setContacts] = useReducer(replaceReducer<ContactDraft[]>, [blankContact(true)])
  const [color, setColor] = useReducer(replaceReducer<string>, client?.color ?? COLOR_PRESETS[0])

  useLayoutEffect(() => {
    if (open) {
      setColor(client?.color ?? COLOR_PRESETS[0])
      setContacts(existingContacts.length > 0 ? existingContacts.map(contactToState) : [blankContact(true)])
    }
  }, [client?.color, client?.id, existingContacts, open])

  const form = useForm({
    defaultValues: { name: client?.name ?? '', website: client?.website ?? '', notes: client?.notes ?? '' },
    onSubmit: async ({ value }) => {
      const savedClient = isEdit
        ? await updateClient.mutateAsync({ id: client.id, ...value })
        : await createClient.mutateAsync({ ...value, color })

      const clientId = savedClient.id

      await Promise.all(
        contacts.filter(c => c._deleted && c.id).map(c =>
          deleteContactMut.mutateAsync({ id: c.id!, clientId }),
        ),
      )
      for (const c of contacts.filter(c => !c._deleted)) {
        const payload = {
          name: c.name,
          title: c.title || undefined,
          email: c.email || undefined,
          phone: c.phone || undefined,
          canText: c.canText,
          whatsapp: c.whatsapp,
          notes: c.notes || undefined,
          isPrimary: c.isPrimary,
        }
        if (c.id) {
          await updateContactMut.mutateAsync({ id: c.id, ...payload })
        }
        else if (c.name.trim()) {
          await createContactMut.mutateAsync({ clientId, ...payload })
        }
      }
      onClose()
    },
  })

  function setPrimary(idx: number) {
    setContacts(prev => prev.map((c, i) => ({ ...c, isPrimary: i === idx })))
  }

  function patchContact(idx: number, patch: Partial<ContactDraft>) {
    setContacts(prev => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)))
  }

  const visibleContacts = contacts.filter(c => !c._deleted)
  const isPending = createClient.isPending || updateClient.isPending

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit client' : 'New client'}</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
          className="mt-1 space-y-5"
        >
          <div className="space-y-3">
            <form.Field name="name">
              {field => (
                <div className="space-y-1.5">
                  <Label>
                    Company / Client name
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={field.state.value}
                    onChange={e => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="Acme Corp"
                    className={cn(field.state.meta.errors.length && 'border-destructive')}
                  />
                  {field.state.meta.errors[0] && (
                    <p className="text-xs text-destructive">{String(field.state.meta.errors[0])}</p>
                  )}
                </div>
              )}
            </form.Field>

            <form.Field name="website">
              {field => (
                <div className="space-y-1.5">
                  <Label>Website</Label>
                  <Input
                    value={field.state.value}
                    onChange={e => field.handleChange(e.target.value)}
                    placeholder="https://acme.com"
                  />
                </div>
              )}
            </form.Field>

            <div className="space-y-1.5">
              <Label>Brand color</Label>
              <div className="flex flex-wrap items-center gap-2">
                {COLOR_PRESETS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={cn(
                      'w-7 h-7 rounded-full transition-all border-2',
                      color === c ? 'border-foreground scale-110' : 'border-transparent',
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <input
                  type="color"
                  value={color}
                  onChange={e => setColor(e.target.value)}
                  className="h-7 w-7 cursor-pointer overflow-hidden border-0 rounded-full bg-transparent p-0"
                />
              </div>
            </div>

            <form.Field name="notes">
              {field => (
                <div className="space-y-1.5">
                  <Label>Notes</Label>
                  <Textarea
                    value={field.state.value}
                    onChange={e => field.handleChange(e.target.value)}
                    placeholder="Any notes about this client…"
                    className="h-20 resize-none"
                  />
                </div>
              )}
            </form.Field>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">Contacts</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setContacts(prev => [...prev, blankContact(false)])}
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                {' '}
                Add contact
              </Button>
            </div>

            {visibleContacts.map((contact) => {
              const realIdx = contacts.indexOf(contact)
              return (
                <ContactRow
                  key={contact.localId}
                  contact={contact}
                  onSetPrimary={() => setPrimary(realIdx)}
                  onChange={patch => patchContact(realIdx, patch)}
                  onDelete={() => {
                    if (contact.id) {
                      patchContact(realIdx, { _deleted: true })
                    }
                    else {
                      setContacts(prev => prev.filter((_, i) => i !== realIdx))
                    }
                  }}
                  showDelete={visibleContacts.length > 1}
                />
              )
            })}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create client'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ContactRow({ contact, onSetPrimary, onChange, onDelete, showDelete }: {
  contact: ContactDraft
  onSetPrimary: () => void
  onChange: (patch: Partial<ContactDraft>) => void
  onDelete: () => void
  showDelete: boolean
}) {
  return (
    <div className={cn(
      'rounded-lg border p-3 space-y-2.5 transition-colors',
      contact.isPrimary ? 'border-primary/30 bg-primary/5' : 'border-border/60 bg-muted/20',
    )}
    >
      <div className="flex items-center gap-2">
        <span className={cn(
          'text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full',
          contact.isPrimary ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground',
        )}
        >
          {contact.isPrimary ? 'Primary' : 'Contact'}
        </span>
        {!contact.isPrimary && (
          <button type="button" onClick={onSetPrimary} className="flex items-center gap-0.5 text-[10px] text-muted-foreground transition-colors hover:text-primary">
            <Star className="h-3 w-3" />
            {' '}
            Set as primary
          </button>
        )}
        {showDelete && (
          <button type="button" onClick={onDelete} className="ml-auto text-muted-foreground transition-colors hover:text-destructive">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-xs">
            Name
            <span className="text-destructive">*</span>
          </Label>
          <Input value={contact.name} onChange={e => onChange({ name: e.target.value })} placeholder="Jane Smith" className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Title / Role</Label>
          <Input value={contact.title} onChange={e => onChange({ title: e.target.value })} placeholder="CTO" className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Email</Label>
          <Input type="email" value={contact.email} onChange={e => onChange({ email: e.target.value })} placeholder="jane@acme.com" className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Phone</Label>
          <Input type="tel" value={contact.phone} onChange={e => onChange({ phone: e.target.value })} placeholder="+1 555 000 0000" className="h-8 text-sm" />
        </div>
      </div>

      <div className="flex items-center gap-5">
        <label className="flex cursor-pointer select-none items-center gap-1.5 text-xs text-muted-foreground">
          <input type="checkbox" checked={contact.canText} onChange={e => onChange({ canText: e.target.checked })} className="rounded" />
          Can text / SMS
        </label>
        <label className="flex cursor-pointer select-none items-center gap-1.5 text-xs text-muted-foreground">
          <input type="checkbox" checked={contact.whatsapp} onChange={e => onChange({ whatsapp: e.target.checked })} className="rounded" />
          WhatsApp
        </label>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Notes</Label>
        <Input value={contact.notes} onChange={e => onChange({ notes: e.target.value })} placeholder="Prefers Slack for quick messages…" className="h-8 text-sm" />
      </div>
    </div>
  )
}
