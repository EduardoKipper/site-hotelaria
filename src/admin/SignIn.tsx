import { useEffect, useRef, useState, type FormEvent } from 'react'
import { MIN_PASSWORD } from '../../shared/check-content.ts'
import type { Errors } from '../../shared/forms.ts'
import { api, ApiError } from './api.ts'
import { TextField } from './fields.tsx'

export type User = { name: string; email: string }

/** Tela de entrada. Com "setup", cria o primeiro acesso, o que só é permitido no próprio computador. */
export function SignIn({ setup, onSignIn }: { setup: boolean; onSignIn: (user: User) => void }) {
  const [draft, setDraft] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [failure, setFailure] = useState('')
  const [sending, setSending] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const title = setup ? 'Crie seu acesso' : 'Entrar no admin'

  useEffect(() => {
    if (Object.keys(errors).length > 0) form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
  }, [errors])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (sending) return
    setSending(true)
    setFailure('')
    setErrors({})
    try {
      const { user } = await api<{ user: User }>('POST', setup ? 'primeiro-acesso' : 'entrar', draft)
      onSignIn(user)
    } catch (reason) {
      setErrors(reason instanceof ApiError ? reason.errors : {})
      setFailure(reason instanceof Error ? reason.message : 'Não foi possível entrar.')
      setSending(false)
    }
  }

  return (
    <main className="sign-in">
      <title>{title}</title>
      <form ref={form} className="edit-form" onSubmit={submit} noValidate>
        <h1>{title}</h1>
        {setup && <p>Este é o primeiro acesso ao admin neste computador. Guarde a senha em um lugar seguro.</p>}
        {setup && (
          <TextField
            label="Seu nome"
            autoComplete="name"
            value={draft.name}
            error={errors.name}
            onChange={(name) => setDraft({ ...draft, name })}
          />
        )}
        <TextField
          label="E-mail"
          type="email"
          autoComplete="username"
          value={draft.email}
          error={errors.email}
          onChange={(email) => setDraft({ ...draft, email })}
        />
        <TextField
          label="Senha"
          type="password"
          autoComplete={setup ? 'new-password' : 'current-password'}
          hint={setup ? `Pelo menos ${MIN_PASSWORD} caracteres.` : undefined}
          value={draft.password}
          error={errors.password}
          onChange={(password) => setDraft({ ...draft, password })}
        />
        <button className="button" type="submit" aria-disabled={sending}>
          {sending ? 'Aguarde…' : setup ? 'Criar acesso' : 'Entrar'}
        </button>
        <p role="alert" className="field-error">
          {failure}
        </p>
      </form>
    </main>
  )
}
