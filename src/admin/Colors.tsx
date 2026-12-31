import { useEffect, useRef } from 'react'
import { defaultTheme, type Theme } from '../../shared/content.ts'
import { AdminPage } from './AdminPage.tsx'
import { api } from './api.ts'
import { useContent } from './content.ts'
import { EditForm } from './EditForm.tsx'

const colors: { key: keyof Theme; label: string; variable: string }[] = [
  { key: 'background', label: 'Fundo das páginas', variable: '--background' },
  { key: 'surface', label: 'Fundo dos formulários', variable: '--surface' },
  { key: 'text', label: 'Texto', variable: '--text' },
  { key: 'dark', label: 'Áreas escuras, como topo e rodapé', variable: '--dark' },
  { key: 'shade', label: 'Esfumado sobre as fotos', variable: '--shade' },
  { key: 'onPrimary', label: 'Texto sobre áreas escuras, fotos e botões', variable: '--on-primary' },
  { key: 'primary', label: 'Botões', variable: '--primary' },
  { key: 'accent', label: 'Destaques e linhas', variable: '--accent' },
]

const pairs: { front: keyof Theme; back: keyof Theme; where: string }[] = [
  { front: 'text', back: 'background', where: 'texto das páginas' },
  { front: 'text', back: 'surface', where: 'texto dos formulários' },
  { front: 'onPrimary', back: 'dark', where: 'texto do topo e do rodapé' },
  { front: 'onPrimary', back: 'shade', where: 'texto sobre as fotos' },
  { front: 'onPrimary', back: 'primary', where: 'texto dos botões' },
  { front: 'dark', back: 'accent', where: 'botão do WhatsApp' },
  { front: 'dark', back: 'background', where: 'botões claros' },
]

const isColor = (value: string) => /^#[0-9a-f]{6}$/i.test(value)

function luminance(color: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const value = parseInt(color.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** Mostra a home de verdade, com as cores ainda não salvas. */
function Preview({ theme }: { theme: Theme }) {
  const frame = useRef<HTMLIFrameElement>(null)

  function paint() {
    const page = frame.current?.contentDocument
    if (!page?.head) return
    const style = page.getElementById('cores-da-previa') ?? page.head.appendChild(page.createElement('style'))
    style.id = 'cores-da-previa'
    const rules = colors.filter(({ key }) => isColor(theme[key]))
    style.textContent = `.site { ${rules.map(({ key, variable }) => `${variable}: ${theme[key]} !important;`).join(' ')} }`
  }
  useEffect(paint)

  return <iframe ref={frame} className="preview" title="Prévia do site" src="/#previa" onLoad={paint} />
}

export function Colors() {
  const { content, reload } = useContent()

  return (
    <AdminPage title="Cores">
      <EditForm<Theme>
        initial={content.site.theme}
        save={async (theme) => {
          await api('PUT', 'site', { theme })
          await reload()
        }}
      >
        {(theme, change, errors) => {
          const weak = pairs.filter(
            ({ front, back }) =>
              isColor(theme[front]) && isColor(theme[back]) && contrast(theme[front], theme[back]) < 4.5,
          )
          return (
            <div className="colors">
              <div className="color-list">
                {colors.map(({ key, label }) => (
                  <div key={key} className="field color-field">
                    <label htmlFor={`cor-${key}`}>{label}</label>
                    <div>
                      <input
                        type="color"
                        aria-label={`${label}: escolher`}
                        value={isColor(theme[key]) ? theme[key] : '#000000'}
                        onChange={(event) => change({ [key]: event.target.value })}
                      />
                      <input
                        id={`cor-${key}`}
                        value={theme[key]}
                        maxLength={7}
                        spellCheck={false}
                        aria-invalid={errors[`theme.${key}`] ? true : undefined}
                        aria-describedby={errors[`theme.${key}`] ? `cor-${key}-erro` : undefined}
                        onChange={(event) => change({ [key]: event.target.value })}
                      />
                    </div>
                    {errors[`theme.${key}`] && (
                      <p id={`cor-${key}-erro`} className="field-error">
                        {errors[`theme.${key}`]}
                      </p>
                    )}
                  </div>
                ))}
                <div role="status">
                  {weak.length > 0 && (
                    <p className="field-error">
                      Com pouco contraste, fica difícil de ler: {weak.map(({ where }) => where).join(', ')}.
                    </p>
                  )}
                </div>
                <button type="button" className="quiet-button" onClick={() => change(defaultTheme)}>
                  Voltar às cores originais
                </button>
              </div>
              <Preview theme={theme} />
            </div>
          )
        }}
      </EditForm>
    </AdminPage>
  )
}
