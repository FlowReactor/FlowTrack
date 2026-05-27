import type { Contact } from '@shared/types'
import { Mail, MessageSquare, Phone, Plus, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useContacts, useCreateContact, useDeleteContact, useUpdateContact } from '@/hooks/useContacts'
import { cn } from '@/lib/utils'

interface Props { clientId: string }

export function ContactsPanel({ clientId }: Props) {
  const { data: contacts = [] } = useContacts(clientId)
  const [adding, setAdding] = useState(false)

  const sorted = [...contacts].sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0))

  return (
    <div className="space-y-3">
      {sorted.map(c => (
        <ContactCard key={c.id} contact={c} clientId={clientId} allContacts={contacts} />
      ))}

      {adding
        ? (
            <NewContactForm clientId={clientId} onDone={() => setAdding(false)} isFirst={contacts.length === 0} />
          )
        : (
            <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs" onClick={() => setAdding(true)}>
              <Plus className="h-3.5 w-3.5" />
              {contacts.length === 0 ? 'Add primary contact' : 'Add contact'}
            </Button>
          )}
    </div>
  )
}

function ContactCard({ contact, clientId, allContacts }: { contact: Contact, clientId: string, allContacts: Contact[] }) {
  const update = useUpdateContact()
  const del = useDeleteContact()
  const [fields, setFields] = useState({
    name: contact.name,
    title: contact.title ?? '',
    email: contact.email ?? '',
    phone: contact.phone ?? '',
    notes: contact.notes ?? '',
  })

  function save(patch: Partial<typeof fields & { canText?: boolean, whatsapp?: boolean, isPrimary?: boolean }>) {
    update.mutate({ id: contact.id, ...patch })
  }

  function blur(key: keyof typeof fields) {
    const val = fields[key]
    if (val !== (contact[key as keyof Contact] ?? '')) {
      save({ [key]: val || undefined })
    }
  }

  function setPrimary() {
    allContacts.filter(c => c.isPrimary && c.id !== contact.id).forEach((c) => {
      update.mutate({ id: c.id, isPrimary: false })
    })
    save({ isPrimary: true })
  }

  return (
    <div className={cn(
      'rounded-xl border p-4 space-y-3 transition-colors',
      contact.isPrimary ? 'border-primary/25 bg-primary/[0.03]' : 'border-border/60 bg-card',
    )}
    >
      {/* Header row */}
      <div className="flex items-center gap-2">
        {contact.isPrimary
          ? (
              <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] text-primary font-semibold tracking-wider uppercase">
                Primary contact
              </span>
            )
          : (
              <button onClick={setPrimary} className="flex items-center gap-1 text-[10px] text-muted-foreground transition-colors hover:text-primary">
                <Star className="h-3 w-3" />
                {' '}
                Set as primary
              </button>
            )}
        <button
          onClick={() => del.mutate({ id: contact.id, clientId })}
          className="ml-auto text-muted-foreground transition-colors hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Name + title */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">Name</label>
          <Input
            value={fields.name}
            onChange={e => setFields(f => ({ ...f, name: e.target.value }))}
            onBlur={() => blur('name')}
            placeholder="Jane Smith"
            className="mt-1 h-8 border-0 border-b rounded-none bg-transparent px-0 text-sm focus-visible:ring-0"
          />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">Title</label>
          <Input
            value={fields.title}
            onChange={e => setFields(f => ({ ...f, title: e.target.value }))}
            onBlur={() => blur('title')}
            placeholder="CTO"
            className="mt-1 h-8 border-0 border-b rounded-none bg-transparent px-0 text-sm focus-visible:ring-0"
          />
        </div>
      </div>

      {/* Email + phone */}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex items-center gap-1.5">
          <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <Input
            type="email"
            value={fields.email}
            onChange={e => setFields(f => ({ ...f, email: e.target.value }))}
            onBlur={() => blur('email')}
            placeholder="jane@acme.com"
            className="h-7 border-0 border-b rounded-none bg-transparent px-0 text-sm focus-visible:ring-0"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <Input
            type="tel"
            value={fields.phone}
            onChange={e => setFields(f => ({ ...f, phone: e.target.value }))}
            onBlur={() => blur('phone')}
            placeholder="+1 555 000 0000"
            className="h-7 border-0 border-b rounded-none bg-transparent px-0 text-sm focus-visible:ring-0"
          />
        </div>
      </div>

      {/* Communication flags + notes */}
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex cursor-pointer select-none items-center gap-1.5 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={contact.canText}
            onChange={e => save({ canText: e.target.checked })}
            className="rounded"
          />
          <MessageSquare className="h-3 w-3" />
          {' '}
          Can text
        </label>
        <label className="flex cursor-pointer select-none items-center gap-1.5 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={contact.whatsapp}
            onChange={e => save({ whatsapp: e.target.checked })}
            className="rounded"
          />
          WhatsApp
        </label>
        <div className="min-w-40 flex-1">
          <Input
            value={fields.notes}
            onChange={e => setFields(f => ({ ...f, notes: e.target.value }))}
            onBlur={() => blur('notes')}
            placeholder="Prefers Slack…"
            className="h-7 border-0 border-b rounded-none bg-transparent px-0 text-xs focus-visible:ring-0"
          />
        </div>
      </div>
    </div>
  )
}

function NewContactForm({ clientId, onDone, isFirst }: { clientId: string, onDone: () => void, isFirst: boolean }) {
  const create = useCreateContact()
  const [fields, setFields] = useState({ name: '', title: '', email: '', phone: '' })

  async function handleAdd() {
    if (!fields.name.trim())
      return
    await create.mutateAsync({
      clientId,
      name: fields.name.trim(),
      title: fields.title || undefined,
      email: fields.email || undefined,
      phone: fields.phone || undefined,
      isPrimary: isFirst,
      canText: false,
      whatsapp: false,
    })
    onDone()
  }

  return (
    <div className="border border-border rounded-xl border-dashed p-4 space-y-3">
      <p className="text-xs text-muted-foreground font-semibold tracking-wider uppercase">
        {isFirst ? 'Primary contact' : 'New contact'}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Input value={fields.name} onChange={e => setFields(f => ({ ...f, name: e.target.value }))} placeholder="Name *" className="h-8 text-sm" autoFocus />
        <Input value={fields.title} onChange={e => setFields(f => ({ ...f, title: e.target.value }))} placeholder="Title / Role" className="h-8 text-sm" />
        <Input type="email" value={fields.email} onChange={e => setFields(f => ({ ...f, email: e.target.value }))} placeholder="Email" className="h-8 text-sm" />
        <Input type="tel" value={fields.phone} onChange={e => setFields(f => ({ ...f, phone: e.target.value }))} placeholder="Phone" className="h-8 text-sm" />
      </div>
      <div className="flex gap-2">
        <Button size="sm" className="h-7 text-xs" onClick={handleAdd} disabled={!fields.name.trim() || create.isPending}>
          {create.isPending ? 'Adding…' : 'Add contact'}
        </Button>
        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={onDone}>Cancel</Button>
      </div>
    </div>
  )
}
