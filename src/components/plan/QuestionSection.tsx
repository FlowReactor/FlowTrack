import type { Question, WorkItem } from '@shared/types'
import { ListPlus, MessageSquare, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { RefText } from '@/components/shared/RefChip'
import { RefInput } from '@/components/shared/RefInput'
import { useAnswerQuestion, useCreateQuestion, useDeleteQuestion, usePromoteAnswer } from '@/hooks/useQuestions'
import { cn } from '@/lib/utils'

interface Props {
  questions: Question[]
  requirementId: string
  projectId: string
  workItems: WorkItem[]
}

export function QuestionSection({ questions, requirementId, projectId, workItems }: Props) {
  const reqQuestions = questions.filter(q => q.requirementId === requirementId)
  const create = useCreateQuestion()
  const answer = useAnswerQuestion()
  const promote = usePromoteAnswer()
  const del = useDeleteQuestion()

  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
  const [addKey, setAddKey] = useState(0)
  const [answeringId, setAnsweringId] = useState<string | null>(null)
  const [answerText, setAnswerText] = useState('')
  const suppressBlurRef = useRef(false)

  async function handleAdd() {
    const text = newText.trim()
    if (!text) {
      setAdding(false)
      return
    }
    await create.mutateAsync({ projectId, requirementId, text, questionType: 'internal' })
    suppressBlurRef.current = true
    setNewText('')
    setAddKey(k => k + 1)
    setTimeout(() => {
      suppressBlurRef.current = false
    }, 0)
  }

  function handleCancel() {
    suppressBlurRef.current = true
    setNewText('')
    setAdding(false)
  }

  function handleBlur() {
    if (suppressBlurRef.current) {
      suppressBlurRef.current = false
      return
    }
    handleAdd()
  }

  function startAnswer(q: Question) {
    setAnsweringId(q.id)
    setAnswerText(q.answer ?? '')
  }

  async function saveAnswer(id: string) {
    if (answerText.trim())
      await answer.mutateAsync({ id, answer: answerText.trim() })
    setAnsweringId(null)
  }

  return (
    <div className="space-y-3">
      {reqQuestions.map(q => (
        <div key={q.id} className="group overflow-hidden border border-border/40 rounded-lg bg-muted/20">
          <div className="flex items-start gap-2 px-3 py-2">
            <span className={cn('mt-0.5 text-xs font-mono font-bold shrink-0', q.answeredAt ? 'text-emerald-400' : 'text-amber-400')}>
              ?
              {q.seqNum}
            </span>
            <div className="min-w-0 flex-1">
              <RefText text={q.text} workItems={workItems} questions={questions} className="text-sm font-medium" />
            </div>
            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              {!q.answeredAt && (
                <button onClick={() => startAnswer(q)} title="Answer" className="text-muted-foreground hover:text-primary">
                  <MessageSquare className="h-3.5 w-3.5" />
                </button>
              )}
              <button onClick={() => del.mutate({ id: q.id, projectId })} title="Delete" className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          {(q.answeredAt || answeringId === q.id) && (
            <div className="border-t border-border/30 bg-muted/10 px-3 py-2">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0 text-[10px] text-muted-foreground font-semibold uppercase">A</span>
                <div className="min-w-0 flex-1">
                  {answeringId === q.id
                    ? (
                        <RefInput
                          value={answerText}
                          onChange={setAnswerText}
                          onBlur={() => saveAnswer(q.id)}
                          placeholder="Type your answer…"
                          multiline
                          workItems={workItems}
                          questions={questions}
                          autoFocus
                          className="text-sm text-foreground"
                        />
                      )
                    : (
                        <span
                          onDoubleClick={() => startAnswer(q)}
                          className="block cursor-text text-sm text-muted-foreground"
                        >
                          <RefText text={q.answer ?? ''} workItems={workItems} questions={questions} />
                        </span>
                      )}
                </div>
                {q.answeredAt && !q.promotedWorkItemId && answeringId !== q.id && (
                  <button
                    onClick={() => promote.mutate({ id: q.id, projectId })}
                    title="Promote answer to work item"
                    className="shrink-0 text-muted-foreground opacity-0 transition-all hover:text-primary group-hover:opacity-100"
                  >
                    <ListPlus className="h-4 w-4" />
                  </button>
                )}
                {q.promotedWorkItemId && (
                  <span className="shrink-0 text-xs text-primary/70 font-semibold font-mono">
                    #
                    {workItems.find(t => t.id === q.promotedWorkItemId)?.seqNum}
                  </span>
                )}
              </div>
              {!q.answeredAt && answeringId !== q.id && (
                <button onClick={() => startAnswer(q)} className="mt-1 text-xs text-muted-foreground/40 hover:text-muted-foreground">
                  + Add answer
                </button>
              )}
            </div>
          )}

          {!q.answeredAt && answeringId !== q.id && (
            <button
              onClick={() => startAnswer(q)}
              className="w-full border-t border-border/20 px-3 py-1.5 text-left text-xs text-muted-foreground/40 transition-colors hover:text-muted-foreground"
            >
              + Add answer
            </button>
          )}
        </div>
      ))}

      {adding
        ? (
            <div className="flex items-center gap-2 border border-border rounded-lg border-dashed p-2">
              <span className="shrink-0 text-xs text-amber-400 font-bold font-mono">?</span>
              <RefInput
                key={addKey}
                value={newText}
                onChange={setNewText}
                onBlur={handleBlur}
                onEnterKey={handleAdd}
                onEscapeKey={handleCancel}
                placeholder="Type your question…"
                workItems={workItems}
                questions={questions}
                autoFocus
                className="flex-1 text-sm"
              />
            </div>
          )
        : (
            <button
              onClick={() => setAdding(true)}
              className="flex items-center gap-1 text-xs text-muted-foreground/40 transition-colors hover:text-muted-foreground"
            >
              <Plus className="h-3 w-3" />
              {' '}
              Add question
            </button>
          )}
    </div>
  )
}
