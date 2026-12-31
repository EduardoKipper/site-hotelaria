import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { MAX_RESUME_BYTES, type Errors, type Values } from '../../shared/forms.ts'

const ErrorsContext = createContext<Errors>({})

type FieldProps = {
  name: string
  label: string
  hint?: string
  type?: 'text' | 'email' | 'tel' | 'date' | 'file' | 'textarea'
  autoComplete?: string
  accept?: string
  min?: string
  inputMode?: 'numeric'
  disabled?: boolean
  onChange?: (value: string) => void
  options?: string[]
  emptyOption?: string
  /** Opções em grupos, no lugar de options. */
  children?: ReactNode
}

export function Field({
  name,
  label,
  hint,
  type = 'text',
  disabled,
  onChange,
  options,
  emptyOption,
  children,
  ...input
}: FieldProps) {
  const id = useId()
  const error = useContext(ErrorsContext)[name]
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')
  const shared = {
    id,
    name,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
    disabled,
    onChange: onChange && ((event: { target: { value: string } }) => onChange(event.target.value)),
  }

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {options || children ? (
        <select {...shared} defaultValue="">
          <option value="">{emptyOption}</option>
          {children}
          {options?.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea {...shared} rows={5} />
      ) : (
        <input {...shared} type={type} {...input} />
      )}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

function Consent({ children }: { children: ReactNode }) {
  const id = useId()
  const error = useContext(ErrorsContext).consent
  return (
    <div className="field">
      <label className="consent">
        <input
          type="checkbox"
          name="consent"
          value="yes"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id : undefined}
        />
        <span>{children}</span>
      </label>
      {error && (
        <p id={id} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

async function readForm(form: HTMLFormElement): Promise<{ values: Values; fileError?: string }> {
  const values: Values = {}
  let fileError: string | undefined
  for (const [name, value] of new FormData(form)) {
    if (typeof value === 'string') {
      values[name] = value
    } else if (value.size > MAX_RESUME_BYTES) {
      fileError = 'O PDF precisa ter até 2 MB.'
    } else if (value.size > 0) {
      const content = await toBase64(value)
      if (!content.startsWith('JVBERi')) fileError = 'O arquivo precisa ser um PDF.'
      values[name] = content
      values[`${name}Name`] = value.name.slice(-200)
    }
  }
  return { values, fileError }
}

type Props = {
  endpoint: string
  check: (values: Values) => Errors
  submitLabel: string
  consent: string
  successTitle: string
  successText: string
  children: ReactNode
}

export function SiteForm({ endpoint, check, submitLabel, consent, successTitle, successText, children }: Props) {
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed' | 'sent'>('idle')
  const form = useRef<HTMLFormElement>(null)
  const success = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (Object.keys(errors).length > 0) form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
  }, [errors])

  useEffect(() => {
    if (status === 'sent') success.current?.focus()
  }, [status])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    setStatus('sending')
    try {
      const { values, fileError } = await readForm(event.currentTarget)
      const found = check(values)
      if (fileError) found.resume = fileError
      setErrors(found)
      if (Object.keys(found).length > 0) {
        setStatus('idle')
        return
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (response.status === 201) {
        setStatus('sent')
        return
      }
      const body: { errors?: Errors } = await response.json().catch(() => ({}))
      setErrors(body.errors ?? {})
      setStatus(body.errors ? 'idle' : 'failed')
    } catch {
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div className="form-card">
        <h2 ref={success} tabIndex={-1}>
          {successTitle}
        </h2>
        <p>{successText}</p>
      </div>
    )
  }

  return (
    <form ref={form} className="form-card" onSubmit={submit} noValidate>
      <ErrorsContext value={errors}>
        {children}
        <Consent>{consent}</Consent>
      </ErrorsContext>
      <div className="trap" aria-hidden="true">
        <label>
          Deixe em branco
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="button" type="submit" aria-disabled={status === 'sending'}>
        {status === 'sending' ? 'Enviando…' : submitLabel}
      </button>
      <p className="form-failure" role="alert">
        {status === 'failed' && 'O envio não foi concluído. Seus dados continuam aqui: tente de novo em alguns minutos.'}
      </p>
    </form>
  )
}
