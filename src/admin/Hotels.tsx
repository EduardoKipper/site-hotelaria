import { MAX_GALLERY } from '../../shared/check-content.ts'
import type { Hotel, Photo } from '../../shared/content.ts'
import { stateName } from '../../shared/states.ts'
import { hotelCount, matches } from '../../shared/text.ts'
import { AdminList } from './AdminList.tsx'
import { useContent } from './content.ts'
import { PhotoField, TextField } from './fields.tsx'
import { ItemEditor } from './ItemEditor.tsx'
import { DestinationOptions } from './options.tsx'

const emptyPhoto: Photo = { src: '', alt: '' }
const blank: Omit<Hotel, 'slug'> = {
  name: '',
  destination: '',
  summary: '',
  description: '',
  amenities: [],
  photo: emptyPhoto,
  gallery: [],
  whatsapp: '55',
  email: '',
}

export function Hotels() {
  const { content } = useContent()
  const places = new Map(
    content.destinations.map((item) => [
      item.slug,
      { label: `${item.name}, ${item.state}`, searched: `${item.name} ${item.state} ${stateName(item.state)}` },
    ]),
  )

  return (
    <AdminList
      kind="hoteis"
      title="Hotéis"
      addLabel="Incluir hotel"
      searchLabel="Buscar hotel"
      filterKey="destino"
      filterLabel="Destino"
      allLabel="Todos os destinos"
      options={<DestinationOptions destinations={content.destinations} />}
      count={hotelCount}
      search={(text, destination) =>
        content.hotels
          .filter((hotel) => !destination || hotel.destination === destination)
          .filter((hotel) => matches(`${hotel.name} ${places.get(hotel.destination)?.searched} ${hotel.email}`, text))
          .map((hotel) => ({
            slug: hotel.slug,
            title: hotel.name,
            detail: places.get(hotel.destination)?.label ?? '',
            photo: hotel.photo,
          }))
      }
    />
  )
}

export function HotelEditor() {
  const { content } = useContent()

  return (
    <ItemEditor
      kind="hoteis"
      noun="hotel"
      items={content.hotels}
      blank={blank}
      title={(hotel) => hotel.name}
      publicPath={(slug) => `/hoteis/${slug}`}
    >
      {(draft, change, errors) => (
        <>
          <div className="field-pair">
            <TextField label="Nome" value={draft.name} error={errors.name} onChange={(name) => change({ name })} />
            <TextField
              label="Destino"
              value={draft.destination}
              error={errors.destination}
              onChange={(destination) => change({ destination })}
            >
              <option value="">Escolha um destino</option>
              <DestinationOptions destinations={content.destinations} />
            </TextField>
          </div>
          <TextField
            label="Resumo"
            hint="Uma frase curta, que aparece nas listas."
            value={draft.summary}
            error={errors.summary}
            onChange={(summary) => change({ summary })}
          />
          <TextField
            label="Descrição"
            rows={5}
            value={draft.description}
            error={errors.description}
            onChange={(description) => change({ description })}
          />
          <TextField
            label="O que o hotel oferece"
            hint="Um item por linha."
            rows={6}
            value={draft.amenities.join('\n')}
            error={errors.amenities}
            onChange={(text) => change({ amenities: text.split('\n') })}
          />
          <div className="field-pair">
            <TextField
              label="WhatsApp"
              type="tel"
              hint="Com 55 e DDD, como 55 51 90000-0000."
              value={draft.whatsapp}
              error={errors.whatsapp}
              onChange={(whatsapp) => change({ whatsapp })}
            />
            <TextField
              label="E-mail"
              type="email"
              hint="Recebe os contatos deste hotel."
              value={draft.email}
              error={errors.email}
              onChange={(email) => change({ email })}
            />
          </div>
          <TextField
            label="Link de reservas (opcional)"
            type="url"
            hint="Cole o link do HBook deste hotel. As datas e os hóspedes são incluídos nele. Sem o link, o botão Reservar abre o WhatsApp do hotel."
            value={draft.bookingUrl ?? ''}
            error={errors.bookingUrl}
            onChange={(bookingUrl) => change({ bookingUrl })}
          />
          <PhotoField
            label="Foto principal"
            photo={draft.photo}
            error={errors.photo}
            altError={errors['photo.alt']}
            onChange={(photo) => change((current) => ({ photo: { ...current.photo, ...photo } }))}
          />
          <h2>Galeria</h2>
          {draft.gallery.map((photo, index) => (
            <PhotoField
              // A posição identifica cada foto enquanto ela é trocada.
              key={index}
              label={`Foto ${index + 1}`}
              photo={photo}
              error={errors[`gallery.${index}`]}
              altError={errors[`gallery.${index}.alt`]}
              onChange={(next) =>
                change((current) => ({
                  gallery: current.gallery.map((item, position) => (position === index ? { ...item, ...next } : item)),
                }))
              }
              onRemove={() =>
                change((current) => ({ gallery: current.gallery.filter((_, position) => position !== index) }))
              }
            />
          ))}
          {errors.gallery && <p className="field-error">{errors.gallery}</p>}
          {draft.gallery.length < MAX_GALLERY && (
            <button
              type="button"
              className="quiet-button"
              onClick={() => change((current) => ({ gallery: [...current.gallery, emptyPhoto] }))}
            >
              Incluir foto na galeria
            </button>
          )}
        </>
      )}
    </ItemEditor>
  )
}
