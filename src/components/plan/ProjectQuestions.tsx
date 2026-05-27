import type { Question, WorkItem } from '@shared/types'
import { ListPlus, MessageSquare, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { RefText } from '@/components/shared/RefChip'
import { RefInput } from '@/components/shared/RefInput'
import { useAnswerQuestion, useCreateQuestion, useDeleteQuestion, usePromoteAnswer, useQuestions } from '@/hooks/useQuestions'
import { useWorkItemsByProject } from '@/hooks/useWorkItems'
import { cn } from '@/lib/utils'

interface QuestionCardProps {
  q: Question
  projectId: string
  workItems: WorkItem[]
  questions: Question[]
  answeringId: string | null
  answerText: string
  setAnsweringId: (id: string | null) => void
  setAnswerText: (t: string) => void
  onAnswer: (id: string) => void
  onDelete: () => void
  onPromote: () => void
}

function QuestionCard({ q, projectId: _projectId, workItems, questions, answeringId, answerText, setAnsweringId, setAnswerText, onAnswer, onDelete, onPromote }: QuestionCardProps) {
  return (
    <div className="group overflow-hidden border border-border/60 rounded-xl bg-card">
      <div className="flex items-start gap-2 px-4 py-3">
        <span className={cn('mt-0.5 text-sm font-mono font-bold shrink-0', q.answeredAt ? 'text-emerald-400' : 'text-amber-400')}>
          ?
          {q.seqNum}
        </span>
        <div className="min-w-0 flex-1">
          <RefText text={q.text} workItems={workItems} questions={questions} className="text-sm font-medium" />
        </div>
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          {!q.answeredAt && (
            <button
              onClick={() => {
                setAnsweringId(q.id)
                setAnswerText(q.answer ?? '')
              }}
              title="Answer"
              className="text-muted-foreground hover:text-primary"
            >
              <MessageSquare className="h-3.5 w-3.5" />
            </button>
          )}
          <button onClick={onDelete} title="Delete" className="text-muted-foreground hover:text-destructive">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="border-t border-border/30 bg-muted/10 px-4 py-2.5">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 text-[10px] text-muted-foreground font-semibold uppercase">A</span>
          <div className="min-w-0 flex-1">
            {answeringId === q.id
              ? (
                  <RefInput
                    value={answerText}
                    onChange={setAnswerText}
                    onBlur={() => onAnswer(q.id)}
                    placeholder="Type your answer…"
                    multiline
                    workItems={workItems}
                    questions={questions}
                    autoFocus
                    className="text-sm"
                  />
                )
              : q.answer
                ? (
                    <span
                      onDoubleClick={() => {
                        setAnsweringId(q.id)
                        setAnswerText(q.answer ?? '')
                      }}
                      className="block cursor-text text-sm text-muted-foreground"
                    >
                      <RefText text={q.answer} workItems={workItems} questions={questions} />
                    </span>
                  )
                : (
                    <button
                      onClick={() => {
                        setAnsweringId(q.id)
                        setAnswerText('')
                      }}
                      className="text-xs text-muted-foreground/40 hover:text-muted-foreground"
                    >
                      + Add answer
                    </button>
                  )}
          </div>
          {q.answeredAt && !q.promotedWorkItemId && answeringId !== q.id && (
            <button onClick={onPromote} title="Promote answer to work item" className="shrink-0 text-muted-foreground opacity-0 transition-all hover:text-primary group-hover:opacity-100">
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
      </div>
    </div>
  )
}

interface Props { projectId: string, clientFirst?: boolean }

export function ProjectQuestions({ projectId, clientFirst }: Props) {
  const { data: questions = [] } = useQuestions(projectId)
  const { data: workItems = [] } = useWorkItemsByProject(projectId)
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

  const projectQuestions = questions.filter(q => !q.requirementId)
  const clientQuestions = projectQuestions.filter(q => q.questionType === 'client')
  const internalQuestions = projectQuestions.filter(q => q.questionType !== 'client')

  async function handleAdd() {
    const text = newText.trim()
    if (!text) {
      setAdding(false)
      return
    }
    await create.mutateAsync({ projectId, text, questionType: 'internal' })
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

  async function saveAnswer(id: string) {
    if (answerText.trim())
      await answer.mutateAsync({ id, answer: answerText.trim() })
    setAnsweringId(null)
  }

  function cardProps(q: Question) {
    return {
      q,
      projectId,
      workItems,
      questions,
      answeringId,
      answerText,
      setAnsweringId,
      setAnswerText,
      onAnswer: saveAnswer,
      onDelete: () => del.mutate({ id: q.id, projectId }),
      onPromote: () => promote.mutate({ id: q.id, projectId }),
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-6 space-y-3">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">Project Questions</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Open questions not tied to a specific requirement</p>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1.5 border border-border/60 rounded-lg px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-border hover:text-foreground"
        >
          <Plus className="h-3.5 w-3.5" />
          {' '}
          New question
        </button>
      </div>

      {adding && (
        <div className="flex items-center gap-2 border border-border rounded-lg border-dashed p-3">
          <span className="shrink-0 text-[11px] text-amber-400 font-bold font-mono">?</span>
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
      )}

      {projectQuestions.length === 0 && !adding && (
        <div className="py-16 text-center text-sm text-muted-foreground/40">No project-level questions yet</div>
      )}

      {clientFirst && clientQuestions.length > 0
        ? (
            <>
              <p className="text-[10px] text-amber-400 font-semibold tracking-wider uppercase">Waiting on client</p>
              {clientQuestions.map(q => <QuestionCard key={q.id} {...cardProps(q)} />)}
              {internalQuestions.length > 0 && (
                <p className="mt-4 text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">Internal</p>
              )}
              {internalQuestions.map(q => <QuestionCard key={q.id} {...cardProps(q)} />)}
            </>
          )
        : (
            projectQuestions.map(q => <QuestionCard key={q.id} {...cardProps(q)} />)
          )}
    </div>
  )
}
