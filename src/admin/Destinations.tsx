import type { Destination } from '../../shared/content.ts'
import { stateName, stateNames } from '../../shared/states.ts'
import { byName, destinationCount, hotelCount, matches } from '../../shared/text.ts'
import { AdminList } from './AdminList.tsx'
import { useContent } from './content.ts'
import { PhotoField, PlaceFields, TextField } from './fields.tsx'
import { ItemEditor } from './ItemEditor.tsx'

const blank: Omit<Destination, 'slug'> = {
  name: '',
  state: '',
  description: '',
  photo: { src: '', alt: '' },
  featured: false,
}

const stateOptions = Object.entries(stateNames)
  .map(([code, name]) => ({ code, name }))
  .sort(byName)
  .map(({ code, name }) => (
    <option key={code} value={code}>
      {name}
    </option>
  ))

export function Destinations() {
  const { content } = useContent()
  const totals = Map.groupBy(content.hotels, (hotel) => hotel.destination)

  return (
    <AdminList
      kind="destinos"
      title="Destinos"
      addLabel="Incluir destino"
      searchLabel="Buscar destino"
      filterKey="estado"
      filterLabel="Estado"
      allLabel="Todos os estados"
      options={stateOptions}
      count={destinationCount}
      search={(text, state) =>
        content.destinations
          .filter((item) => !state || item.state === state)
          .filter((item) => matches(`${item.name} ${item.state} ${stateName(item.state)}`, text))
          .map((item) => {
            const total = totals.get(item.slug)?.length ?? 0
            const detail = total > 0 ? hotelCount(total) : 'Sem hotéis, ainda não aparece no site'
            return { slug: item.slug, title: `${item.name}, ${item.state}`, detail, photo: item.photo }
          })
      }
    />
  )
}

export function DestinationEditor() {
  const { content } = useContent()

  return (
    <ItemEditor
      kind="destinos"
      noun="destino"
      items={content.destinations}
      blank={blank}
      title={(item) => item.name}
      publicPath={(slug) => `/hoteis?destino=${slug}`}
    >
      {(draft, change, errors) => (
        <>
          <div className="field-pair">
            <TextField label="Nome" value={draft.name} error={errors.name} onChange={(name) => change({ name })} />
            <TextField label="Estado" value={draft.state} error={errors.state} onChange={(state) => change({ state })}>
              <option value="">Escolha um estado</option>
              {stateOptions}
            </TextField>
          </div>
          <PlaceFields
            lat={draft.lat}
            lng={draft.lng}
            errors={errors}
            onChange={(place) => change(place as Partial<Destination>)}
          />
          <TextField
            label="Descrição"
            hint="Uma frase curta sobre o lugar."
            value={draft.description}
            error={errors.description}
            onChange={(description) => change({ description })}
          />
          <div className="field">
            <label className="consent">
              <input
                type="checkbox"
                checked={draft.featured ?? false}
                onChange={(event) => change({ featured: event.target.checked })}
              />
              <span>Destacar na abertura da home. Os destacados vêm primeiro nas janelas.</span>
            </label>
          </div>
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
