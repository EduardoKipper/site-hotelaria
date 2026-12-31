import { useState } from 'react'
import { MAX_SPOTS } from '../../shared/check-content.ts'
import type { Spot } from '../../shared/content.ts'
import { stateName, stateNames } from '../../shared/states.ts'
import { byName } from '../../shared/text.ts'
import { AdminPage } from './AdminPage.tsx'
import { api } from './api.ts'
import { useContent } from './content.ts'
import { EditForm } from './EditForm.tsx'
import { PlaceFields, TextField } from './fields.tsx'

const states = Object.entries(stateNames)
  .map(([code, name]) => ({ code, name }))
  .sort(byName)

export function Spots() {
  const { content, reload } = useContent()
  const [state, setState] = useState(content.destinations[0]?.state ?? 'RS')
  const cities = content.destinations.filter((item) => item.state === state).length

  return (
    <AdminPage title="Pontos turísticos">
      <EditForm<{ spots: Spot[] }>
        initial={{ spots: content.site.spots }}
        save={async (draft) => {
          await api('PUT', 'site', draft)
          await reload()
        }}
      >
        {({ spots }, change, errors) => {
          const edit = (index: number, next: Partial<Spot>) =>
            change((draft) => ({ spots: draft.spots.map((item, position) => (position === index ? { ...item, ...next } : item)) }))
          const total = (code: string) => spots.filter((item) => item.state === code).length
          const wrong = new Set(
            Object.keys(errors)
              .map((key) => spots[Number(key.split('.')[1])]?.state)
              .filter((code) => code && code !== state),
          )
          return (
            <>
              <p>Eles aparecem no mapa da home, quando alguém abre um estado.</p>
              <TextField label="Estado" value={state} onChange={setState}>
                {states.map(({ code, name }) => (
                  <option key={code} value={code}>
                    {name} ({total(code)})
                  </option>
                ))}
              </TextField>
              {cities === 0 && (
                <p className="field-hint">
                  {stateName(state)} ainda não tem destino cadastrado. Os pontos aparecem quando o primeiro tiver hotéis.
                </p>
              )}
              {wrong.size > 0 && (
                <p className="field-error">Confira também: {[...wrong].map((code) => stateName(code)).join(', ')}.</p>
              )}
              {errors.spots && <p className="field-error">{errors.spots}</p>}
              {spots.map(
                (spot, index) =>
                  spot.state === state && (
                    <section key={index} className="form-group">
                      <div className="field-pair">
                        <TextField
                          label="Nome"
                          value={spot.name}
                          error={errors[`spots.${index}.name`]}
                          onChange={(name) => edit(index, { name })}
                        />
                        <TextField
                          label="Onde fica"
                          value={spot.place}
                          error={errors[`spots.${index}.place`]}
                          onChange={(place) => edit(index, { place })}
                        />
                      </div>
                      <PlaceFields
                        lat={spot.lat}
                        lng={spot.lng}
                        errors={errors}
                        prefix={`spots.${index}.`}
                        onChange={(place) => edit(index, place as Partial<Spot>)}
                      />
                      <button
                        type="button"
                        className="quiet-button"
                        onClick={() => change((draft) => ({ spots: draft.spots.filter((_, position) => position !== index) }))}
                      >
                        Tirar {spot.name || 'este ponto'}
                      </button>
                    </section>
                  ),
              )}
              {total(state) < MAX_SPOTS && (
                <button
                  type="button"
                  className="quiet-button"
                  onClick={() =>
                    change((draft) => ({
                      spots: [...draft.spots, { name: '', place: '', state, lat: '', lng: '' } as unknown as Spot],
                    }))
                  }
                >
                  Incluir ponto turístico
                </button>
              )}
            </>
          )
        }}
      </EditForm>
    </AdminPage>
  )
}
