import { useEffect, useId, useState, type ReactNode } from 'react'
import { defaultTexture, type Texture } from '../../shared/content.ts'
import { textureClass, textureVars } from '../components/texture.ts'
import { AdminPage } from './AdminPage.tsx'
import { api } from './api.ts'
import { useContent } from './content.ts'
import { EditForm } from './EditForm.tsx'
import { paintTexture } from './paint-texture.ts'
import { Preview } from './Preview.tsx'
import { resizePhoto, toBase64 } from './resize-photo.ts'

const kinds: { value: Texture['kind']; label: string }[] = [
  { value: 'linho', label: 'Linho' },
  { value: 'imagem', label: 'Imagem enviada por você' },
  { value: 'lisa', label: 'Sem textura' },
]

const send = async (content: string) => (await api<{ src: string }>('POST', 'fotos', { content })).src

async function layer({ source, keepColors, strength, mirror }: Texture) {
  const response = await fetch(source)
  if (!response.ok) throw new Error('A imagem enviada não abriu. Envie de novo.')
  return paintTexture(await response.blob(), { keepColors, strength, mirror })
}

export function TexturePage() {
  const { content, reload } = useContent()
  const [path, setPath] = useState('/')
  const hotel = content.hotels[0]

  return (
    <AdminPage title="Textura">
      <EditForm<Texture>
        initial={content.site.texture}
        save={async (draft) => {
          // A camada é refeita ao salvar, com os ajustes finais.
          const image = draft.kind === 'imagem' && draft.source ? await send(await toBase64(await layer(draft))) : draft.image
          await api('PUT', 'site', { texture: { ...draft, image } })
          await reload()
        }}
      >
        {(draft, change, errors) => (
          <div className="colors">
            <div className="color-list">
              <fieldset className="choices">
                <legend>Fundo do site</legend>
                {kinds.map(({ value, label }) => (
                  <Choice key={value} checked={draft.kind === value} onChange={() => change({ kind: value })}>
                    {label}
                  </Choice>
                ))}
              </fieldset>
              {draft.kind === 'imagem' && (
                <>
                  <ImageField source={draft.source} error={errors['texture.image']} onChange={(source) => change({ source })} />
                  <fieldset className="choices">
                    <legend>Cores da textura</legend>
                    <Choice checked={!draft.keepColors} onChange={() => change({ keepColors: false })}>
                      Usar as cores do site
                    </Choice>
                    <Choice checked={draft.keepColors} onChange={() => change({ keepColors: true })}>
                      Manter as cores da imagem
                    </Choice>
                  </fieldset>
                  <Slider
                    label="Intensidade"
                    unit="%"
                    from={10}
                    to={100}
                    step={5}
                    value={draft.strength}
                    onChange={(strength) => change({ strength })}
                  />
                  <Slider
                    label="Tamanho da imagem"
                    unit=" px"
                    from={80}
                    to={1200}
                    step={20}
                    value={draft.size}
                    onChange={(size) => change({ size })}
                  />
                  <Choice type="checkbox" checked={draft.mirror} onChange={(mirror) => change({ mirror })}>
                    Espelhar para esconder as emendas
                  </Choice>
                </>
              )}
              <Choice type="checkbox" checked={draft.relief} onChange={(relief) => change({ relief })}>
                Mostrar as linhas de relevo
              </Choice>
              <button
                type="button"
                className="quiet-button"
                onClick={() => change({ ...defaultTexture, image: draft.image, source: draft.source })}
              >
                Voltar ao padrão
              </button>
            </div>
            <div>
              <div className="preview-tabs">
                <button type="button" className="quiet-button" aria-pressed={path === '/'} onClick={() => setPath('/')}>
                  Home
                </button>
                {hotel && (
                  <button
                    type="button"
                    className="quiet-button"
                    aria-pressed={path !== '/'}
                    onClick={() => setPath(`/hoteis/${hotel.slug}`)}
                  >
                    Página do hotel
                  </button>
                )}
              </div>
              <TexturePreview draft={draft} path={path} />
            </div>
          </div>
        )}
      </EditForm>
    </AdminPage>
  )
}

function TexturePreview({ draft, path }: { draft: Texture; path: string }) {
  const [image, setImage] = useState('')
  const [failure, setFailure] = useState('')
  const { kind, source, keepColors, strength, mirror } = draft

  useEffect(() => {
    if (kind !== 'imagem' || !source) return
    let current = true
    let url = ''
    // Espera a pessoa parar de arrastar o controle.
    const timer = setTimeout(() => {
      layer({ ...draft, source, keepColors, strength, mirror }).then(
        (blob) => {
          if (!current) return
          url = URL.createObjectURL(blob)
          setImage(url)
          setFailure('')
        },
        (reason: Error) => current && setFailure(reason.message),
      )
    }, 150)
    return () => {
      current = false
      clearTimeout(timer)
      if (url) setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
    // O tamanho e as linhas de relevo não mudam a camada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, source, keepColors, strength, mirror])

  const shown = { ...draft, image }
  const classes = textureClass(shown).split(' ')
  const css = Object.entries(textureVars(shown)).map(([name, value]) => `${name}: ${value} !important;`)
  return (
    <>
      {kind === 'imagem' && failure && (
        <p role="alert" className="field-error">
          {failure}
        </p>
      )}
      <Preview
        key={path}
        path={path}
        css={css.join(' ')}
        classes={{ textured: classes.includes('textured'), relief: classes.includes('relief') }}
      />
    </>
  )
}

type ChoiceProps = { type?: 'radio' | 'checkbox'; checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }

function Choice({ type = 'radio', checked, onChange, children }: ChoiceProps) {
  return (
    <label className="choice">
      <input type={type} checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{children}</span>
    </label>
  )
}

type SliderProps = {
  label: string
  unit: string
  from: number
  to: number
  step: number
  value: number
  onChange: (value: number) => void
}

function Slider({ label, unit, from, to, step, value, onChange }: SliderProps) {
  const id = useId()
  return (
    <div className="slider">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>
        {value}
        {unit}
      </output>
      <input
        id={id}
        type="range"
        min={from}
        max={to}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

function ImageField({ source, error, onChange }: { source: string; error?: string; onChange: (source: string) => void }) {
  const id = useId()
  const [sending, setSending] = useState(false)
  const [failure, setFailure] = useState('')
  const message = failure || error

  async function upload(file: File | undefined) {
    if (!file) return
    setSending(true)
    setFailure('')
    try {
      onChange(await send(await resizePhoto(file)))
    } catch (reason) {
      setFailure(reason instanceof Error ? reason.message : 'A imagem não foi enviada.')
    }
    setSending(false)
  }

  return (
    <div className="field">
      <label htmlFor={id}>{source ? 'Trocar imagem' : 'Enviar imagem'}</label>
      {source && <img className="texture-thumb" src={source} alt="Imagem enviada" />}
      <input
        id={id}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        disabled={sending}
        aria-invalid={message ? true : undefined}
        aria-describedby={`${id}-status`}
        onChange={(event) => {
          void upload(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      <p id={`${id}-status`} role="status" className={message ? 'field-error' : 'field-hint'}>
        {sending ? 'Enviando a imagem…' : (message ?? 'JPG, PNG ou WebP. Funciona melhor com tecidos, papéis e folhas.')}
      </p>
    </div>
  )
}
