import { MAX_SOCIAL } from '../../shared/check-content.ts'
import type { SiteContent, SocialLink } from '../../shared/content.ts'
import { AdminPage } from './AdminPage.tsx'
import { api } from './api.ts'
import { useContent } from './content.ts'
import { EditForm } from './EditForm.tsx'
import { PhotoField, TextField } from './fields.tsx'

type TextKey = keyof SiteContent['texts']
type PhotoKey = 'interludePhoto' | 'eventsPhoto' | 'careersPhoto' | 'partnersPhoto'
type Draft = Omit<SiteContent, 'theme' | 'texture' | 'spots'>

const groups: { title: string; texts: [TextKey, string][]; photo?: [PhotoKey, string] }[] = [
  {
    title: 'Abertura da home',
    texts: [
      ['homeTitle', 'Título'],
      ['homeIntro', 'Texto ao lado do título'],
    ],
  },
  {
    title: 'Destinos e hotéis na home',
    texts: [
      ['homeDestinationsTitle', 'Título do mapa'],
      ['homeHotelsTitle', 'Título das regiões'],
    ],
  },
  {
    title: 'Janela que cresce na home',
    texts: [
      ['interludeTitle', 'Título'],
      ['interludeText', 'Texto'],
    ],
    photo: ['interludePhoto', 'Foto'],
  },
  {
    title: 'Textos de abertura das páginas',
    texts: [
      ['hotelsIntro', 'Hotéis'],
      ['destinationsIntro', 'Destinos'],
    ],
  },
  {
    title: 'Eventos',
    texts: [['eventsIntro', 'Texto da página e do atalho na home']],
    photo: ['eventsPhoto', 'Foto'],
  },
  {
    title: 'Trabalhe conosco',
    texts: [['careersIntro', 'Texto da página e do atalho na home']],
    photo: ['careersPhoto', 'Foto'],
  },
  {
    title: 'Seja nosso parceiro',
    texts: [['partnersIntro', 'Texto da página e do atalho na home']],
    photo: ['partnersPhoto', 'Foto'],
  },
  { title: 'Rodapé', texts: [['footerNote', 'Texto']] },
]

const blankLink: SocialLink = { name: '', handle: '', url: 'https://', photo: { src: '', alt: '' } }

export function Texts() {
  const { content, reload } = useContent()
  const { theme: _theme, texture: _texture, spots: _spots, ...initial } = content.site

  return (
    <AdminPage title="Textos e redes">
      <EditForm<Draft>
        initial={initial}
        save={async (draft) => {
          await api('PUT', 'site', draft)
          await reload()
        }}
      >
        {(draft, change, errors) => {
          const changeLink = (index: number, next: (link: SocialLink) => Partial<SocialLink>) =>
            change((current) => ({
              social: current.social.map((link, position) => (position === index ? { ...link, ...next(link) } : link)),
            }))
          return (
            <>
              <TextField
                label="Nome da rede"
                value={draft.brand}
                error={errors.brand}
                onChange={(brand) => change({ brand })}
              />
              {groups.map(({ title, texts, photo }) => (
                <section key={title} className="form-group">
                  <h2>{title}</h2>
                  {texts.map(([key, label]) => (
                    <TextField
                      key={key}
                      label={label}
                      rows={key.endsWith('Title') ? undefined : 2}
                      value={draft.texts[key]}
                      error={errors[`texts.${key}`]}
                      onChange={(value) => change((current) => ({ texts: { ...current.texts, [key]: value } }))}
                    />
                  ))}
                  {photo && (
                    <PhotoField
                      label={photo[1]}
                      photo={draft[photo[0]]}
                      error={errors[photo[0]]}
                      altError={errors[`${photo[0]}.alt`]}
                      onChange={(next) => change((current) => ({ [photo[0]]: { ...current[photo[0]], ...next } }))}
                    />
                  )}
                </section>
              ))}
              <section className="form-group">
                <h2>Redes sociais</h2>
                <TextField
                  label="Título na home"
                  value={draft.texts.socialTitle}
                  error={errors['texts.socialTitle']}
                  onChange={(socialTitle) => change((current) => ({ texts: { ...current.texts, socialTitle } }))}
                />
                <TextField
                  label="Texto na home"
                  rows={2}
                  value={draft.texts.socialText}
                  error={errors['texts.socialText']}
                  onChange={(socialText) => change((current) => ({ texts: { ...current.texts, socialText } }))}
                />
                {draft.social.map((link, index) => (
                  <div key={index} className="social-link">
                    <div className="field-pair">
                      <TextField
                        label="Rede"
                        value={link.name}
                        error={errors[`social.${index}.name`]}
                        onChange={(name) => changeLink(index, () => ({ name }))}
                      />
                      <TextField
                        label="Endereço do perfil"
                        type="url"
                        value={link.url}
                        error={errors[`social.${index}.url`]}
                        onChange={(url) => changeLink(index, () => ({ url }))}
                      />
                    </div>
                    <TextField
                      label="Texto abaixo do nome"
                      value={link.handle}
                      error={errors[`social.${index}.handle`]}
                      onChange={(handle) => changeLink(index, () => ({ handle }))}
                    />
                    <PhotoField
                      label={`Foto de ${link.name || 'rede social'}`}
                      photo={link.photo}
                      error={errors[`social.${index}.photo`]}
                      altError={errors[`social.${index}.photo.alt`]}
                      onChange={(photo) => changeLink(index, (current) => ({ photo: { ...current.photo, ...photo } }))}
                    />
                    <button
                      type="button"
                      className="quiet-button"
                      onClick={() =>
                        change((current) => ({ social: current.social.filter((_, position) => position !== index) }))
                      }
                    >
                      Tirar {link.name || 'esta rede'}
                    </button>
                  </div>
                ))}
                {draft.social.length < MAX_SOCIAL && (
                  <button
                    type="button"
                    className="quiet-button"
                    onClick={() => change((current) => ({ social: [...current.social, blankLink] }))}
                  >
                    Incluir rede social
                  </button>
                )}
              </section>
            </>
          )
        }}
      </EditForm>
    </AdminPage>
  )
}
