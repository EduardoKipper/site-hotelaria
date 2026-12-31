import type { HotelEvent } from '../../shared/content.ts'
import { matches } from '../../shared/text.ts'
import { AdminList } from './AdminList.tsx'
import { useContent } from './content.ts'
import { PhotoField, TextField } from './fields.tsx'
import { ItemEditor } from './ItemEditor.tsx'
import { HotelOptions } from './options.tsx'

const blank: Omit<HotelEvent, 'slug'> = {
  title: '',
  hotel: '',
  when: '',
  description: '',
  photo: { src: '', alt: '' },
}

export function Events() {
  const { content } = useContent()
  const names = new Map(content.hotels.map((hotel) => [hotel.slug, hotel.name]))

  return (
    <AdminList
      kind="eventos"
      title="Eventos"
      addLabel="Incluir evento"
      searchLabel="Buscar evento"
      filterKey="hotel"
      filterLabel="Hotel"
      allLabel="Todos os hotéis"
      options={<HotelOptions hotels={content.hotels} />}
      count={(total) => (total === 1 ? '1 evento' : `${total} eventos`)}
      search={(text, hotel) =>
        content.events
          .filter((event) => !hotel || event.hotel === hotel)
          .filter((event) => matches(`${event.title} ${event.when} ${names.get(event.hotel) ?? ''}`, text))
          .map((event) => ({
            slug: event.slug,
            title: event.title,
            detail: [event.when, names.get(event.hotel)].filter(Boolean).join(', '),
            photo: event.photo,
          }))
      }
    />
  )
}

export function EventEditor() {
  const { content } = useContent()

  return (
    <ItemEditor
      kind="eventos"
      noun="evento"
      items={content.events}
      blank={blank}
      title={(event) => event.title}
      publicPath={() => '/eventos'}
    >
      {(draft, change, errors) => (
        <>
          <TextField label="Título" value={draft.title} error={errors.title} onChange={(title) => change({ title })} />
          <div className="field-pair">
            <TextField
              label="Quando"
              hint="Como sextas-feiras, às 19h."
              value={draft.when}
              error={errors.when}
              onChange={(when) => change({ when })}
            />
            <TextField
              label="Hotel"
              hint="O evento leva à página dele."
              value={draft.hotel}
              error={errors.hotel}
              onChange={(hotel) => change({ hotel })}
            >
              <option value="">Nenhum hotel</option>
              <HotelOptions hotels={content.hotels} />
            </TextField>
          </div>
          <TextField
            label="Descrição"
            rows={4}
            value={draft.description}
            error={errors.description}
            onChange={(description) => change({ description })}
          />
          <PhotoField
            label="Foto"
            photo={draft.photo}
            error={errors.photo}
            altError={errors['photo.alt']}
            onChange={(photo) => change((current) => ({ photo: { ...current.photo, ...photo } }))}
          />
        </>
      )}
    </ItemEditor>
  )
}
