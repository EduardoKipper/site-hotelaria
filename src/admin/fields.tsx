import { useId, useState, type ClipboardEvent, type HTMLInputTypeAttribute, type ReactNode } from 'react'
import type { Photo } from '../../shared/content.ts'
import type { Errors } from '../../shared/forms.ts'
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

type PlaceChange = { lat?: number | string; lng?: number | string }
type PlaceProps = PlaceChange & {
  errors: Errors
  /** Começo do nome dos campos nos erros, como "spots.2.". */
  prefix?: string
  onChange: (change: PlaceChange) => void
}

const twoNumbers = /^\s*\(?(-?\d+[.,]\d+)\s*[,; ]\s*(-?\d+[.,]\d+)\)?\s*$/

/** Latitude e longitude. Colar os dois números de uma vez, como o Google Maps copia, preenche os dois campos. */
export function PlaceFields({ lat, lng, errors, prefix = '', onChange }: PlaceProps) {
  // Troca o que já estava nos campos, mesmo sem selecionar o texto antes de colar.
  function paste(event: ClipboardEvent) {
    const both = event.clipboardData.getData('text').match(twoNumbers)
    if (!both) return
    event.preventDefault()
    onChange({ lat: both[1], lng: both[2] })
  }
  return (
    <div className="place-fields">
      <p className="field-hint">
        Lugar no mapa. No Google Maps, clique com o botão direito no lugar, clique nos números que aparecem e cole aqui.
      </p>
      <div className="field-pair" onPaste={paste}>
        <TextField label="Latitude" value={String(lat ?? '')} error={errors[`${prefix}lat`]} onChange={(value) => onChange({ lat: value })} />
        <TextField label="Longitude" value={String(lng ?? '')} error={errors[`${prefix}lng`]} onChange={(value) => onChange({ lng: value })} />
      </div>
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
