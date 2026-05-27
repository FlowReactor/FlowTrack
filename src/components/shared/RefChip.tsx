import type { Question, WorkItem } from '@shared/types'
import { parseRefs } from '@/lib/references'
import { cn } from '@/lib/utils'

interface Props {
  text: string
  workItems?: WorkItem[]
  questions?: Question[]
  className?: string
}

export function RefText({ text, workItems = [], questions = [], className }: Props) {
  const tokens = parseRefs(text)
  return (
    <span className={className}>
      {tokens.map((token) => {
        if (token.type === 'text')
          return <span key={`${token.type}-${token.start}`}>{token.value}</span>
        if (token.type === 'taskRef') {
          const item = workItems.find(t => t.seqNum === token.seqNum)
          return (
            <span
              key={`${token.type}-${token.start}`}
              title={item ? `#${item.seqNum} — ${item.title} [${item.status}]` : `Item #${token.seqNum} (not found)`}
              className={cn(
                'inline-flex items-center gap-0.5 px-1.5 py-0 rounded text-[11px] font-mono font-semibold mx-0.5 cursor-default',
                item?.status === 'done'
                  ? 'bg-emerald-500/15 text-emerald-400 line-through'
                  : 'bg-indigo-500/15 text-indigo-400',
              )}
            >
              #
              {token.seqNum}
            </span>
          )
        }
        // questionRef
        const q = questions.find(q => q.seqNum === token.seqNum)
        return (
          <span
            key={`${token.type}-${token.start}`}
            title={q ? `?${q.seqNum} — ${q.text}${q.answer ? `\nA: ${q.answer}` : ' [Open]'}` : `Question ?${token.seqNum} (not found)`}
            className={cn(
              'inline-flex items-center gap-0.5 px-1.5 py-0 rounded text-[11px] font-mono font-semibold mx-0.5 cursor-default',
              q?.answeredAt
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-amber-500/15 text-amber-400',
            )}
          >
            ?
            {token.seqNum}
          </span>
        )
      })}
    </span>
  )
}
