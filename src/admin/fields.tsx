import { useId, useState, type HTMLInputTypeAttribute, type ReactNode } from 'react'
import type { Photo } from '../../shared/content.ts'
import { Picture } from '../components/Picture.tsx'
import { api } from './api.ts'
import { resizePhoto } from './resize-photo.ts'

type FieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  hint?: string
  rows?: number
  type?: HTMLInputTypeAttribute
  autoComplete?: string
  /** Opções de uma lista. Quando existem, o campo vira um seletor. */
  children?: ReactNode
}

export function TextField({ label, value, onChange, error, hint, rows, type = 'text', autoComplete, children }: FieldProps) {
  const id = useId()
  const shared = {
    id,
    value,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
  }
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {children ? (
        <select {...shared}>{children}</select>
      ) : rows ? (
        <textarea {...shared} rows={rows} />
      ) : (
        <input {...shared} type={type} autoComplete={autoComplete} />
      )}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

type PhotoFieldProps = {
  label: string
  photo: Photo
  onChange: (change: Partial<Photo>) => void
  error?: string
  altError?: string
  onRemove?: () => void
}

export function PhotoField({ label, photo, onChange, error, altError, onRemove }: PhotoFieldProps) {
  const id = useId()
  const [status, setStatus] = useState<'idle' | 'sending'>('idle')
  const [failure, setFailure] = useState('')

  async function upload(file: File | undefined) {
    if (!file) return
    setStatus('sending')
    setFailure('')
    try {
      const { src } = await api<{ src: string }>('POST', 'fotos', { content: await resizePhoto(file) })
      onChange({ src })
    } catch (reason) {
      setFailure(reason instanceof Error ? reason.message : 'A foto não foi enviada.')
    }
    setStatus('idle')
  }

  const message = failure || error
  return (
    <fieldset className="photo-field">
      <legend>{label}</legend>
      <div className="photo-preview">{photo.src && <Picture photo={photo} sizes="16rem" decorative />}</div>
      <div className="photo-inputs">
        <div className="field">
          <label htmlFor={id}>{photo.src ? 'Trocar foto' : 'Enviar foto'}</label>
          <input
            id={id}
            type="file"
            accept="image/*"
            disabled={status === 'sending'}
            aria-invalid={message ? true : undefined}
            aria-describedby={`${id}-status`}
            onChange={(event) => {
              void upload(event.target.files?.[0])
              event.target.value = ''
            }}
          />
          <p id={`${id}-status`} role="status" className={message ? 'field-error' : 'field-hint'}>
            {status === 'sending' ? 'Enviando a foto…' : message}
          </p>
        </div>
        <TextField
          label="Descrição da foto"
          hint="O que aparece nela, para quem não consegue ver."
          value={photo.alt}
          error={altError}
          onChange={(alt) => onChange({ alt })}
        />
        <details>
          <summary>Usar uma foto da internet</summary>
          <TextField label="Endereço da foto" value={photo.src} onChange={(src) => onChange({ src })} />
        </details>
        {onRemove && (
          <button type="button" className="quiet-button" onClick={onRemove}>
            Tirar esta foto
          </button>
        )}
      </div>
    </fieldset>
  )
}
