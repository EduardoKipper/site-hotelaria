import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useBlocker } from 'react-router'
import type { Errors } from '../../shared/forms.ts'
import { ApiError } from './api.ts'

export type Change<T> = (change: Partial<T> | ((draft: T) => Partial<T>)) => void

type Props<T> = {
  initial: T
  save: (draft: T) => Promise<void>
  /** Chamado depois de salvar, quando já é seguro sair da tela. */
  onSaved?: () => void
  submitLabel?: string
  children: (draft: T, change: Change<T>, errors: Errors) => ReactNode
  extra?: ReactNode
}

export function EditForm<T extends object>({ initial, save, onSaved, submitLabel = 'Salvar', children, extra }: Props<T>) {
  const [draft, setDraft] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [failure, setFailure] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const dirty = draft !== saved

  const change: Change<T> = (next) => {
    setStatus('idle')
    setDraft((current) => ({ ...current, ...(typeof next === 'function' ? next(current) : next) }))
  }

  const blocker = useBlocker(dirty)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (window.confirm('Sair sem salvar as mudanças?')) blocker.proceed()
    else blocker.reset()
  }, [blocker])

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // Espera a tela saber que não há mudanças pendentes, para não perguntar se quer sair sem salvar.
  useEffect(() => {
    if (saved !== initial) onSaved?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved])

  useEffect(() => {
    if (Object.keys(errors).length > 0) form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
  }, [errors])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (status === 'saving') return
    setStatus('saving')
    setFailure('')
    setErrors({})
    try {
      await save(draft)
      setSaved(draft)
      setStatus('saved')
    } catch (reason) {
      setStatus('idle')
      setErrors(reason instanceof ApiError ? reason.errors : {})
      setFailure(reason instanceof Error ? reason.message : 'Não foi possível salvar.')
    }
  }

  return (
    <form ref={form} className="edit-form" onSubmit={submit} noValidate>
      {children(draft, change, errors)}
      <div className="save-bar">
        <button className="button" type="submit" aria-disabled={status === 'saving'}>
          {status === 'saving' ? 'Salvando…' : submitLabel}
        </button>
        <p role="status">{status === 'saved' && 'Salvo. O site já mostra a mudança.'}</p>
        <p role="alert" className="field-error">
          {failure}
        </p>
        {extra}
      </div>
    </form>
  )
}
