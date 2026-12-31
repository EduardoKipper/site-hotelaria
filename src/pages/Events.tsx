import { useState } from 'react'
import { dateAfter } from '../../shared/booking.ts'
import { checkEventRequest, eventTypes, type Values } from '../../shared/forms.ts'
import { byName } from '../../shared/text.ts'
import { FormPage } from '../components/FormPage.tsx'
import { Field, SiteForm } from '../components/SiteForm.tsx'
import { hotelsIn, states } from '../data/catalog.ts'
import { site } from '../data/site.ts'

const cities = new Map<string, string>(
  states.flatMap((state) => state.destinations.map((item) => [`${item.name}, ${item.state}`, item.slug] as const)),
)

function check(values: Values) {
  const errors = checkEventRequest(values)
  // Só aqui, porque o "hoje" do servidor pode já ser o dia seguinte.
  if (!errors.startDate && values.startDate && values.startDate < dateAfter(0)) {
    errors.startDate = 'Escolha a partir de hoje.'
  }
  return errors
}

export function Events() {
  const [city, setCity] = useState('')
  const [start, setStart] = useState('')
  const hotels = city ? [...hotelsIn(cities.get(city) ?? '')].sort(byName) : []

  return (
    <FormPage title="Eventos" intro={site.texts.eventsIntro} photo={site.eventsPhoto}>
      <SiteForm
        endpoint="/api/pedidos-de-evento"
        check={check}
        submitLabel="Enviar pedido"
        consent="Autorizo a rede a guardar estes dados para responder ao pedido."
        successTitle="Pedido enviado"
        successText="A equipe de eventos vai entrar em contato por e-mail ou telefone."
      >
        <fieldset className="form-section">
          <legend>Contato</legend>
          <div className="field-pair">
            <Field name="name" label="Seu nome" autoComplete="name" />
            <Field name="company" label="Empresa (opcional)" autoComplete="organization" />
          </div>
          <div className="field-pair">
            <Field name="phone" label="Telefone com DDD" type="tel" autoComplete="tel" />
            <Field name="email" label="E-mail" type="email" autoComplete="email" />
          </div>
        </fieldset>
        <fieldset className="form-section">
          <legend>Sobre o evento</legend>
          <p className="field-hint">Preencha o que já souber. O resto a equipe combina com você.</p>
          <div className="field-pair">
            <Field name="startDate" label="Data de início" type="date" min={dateAfter(0)} onChange={setStart} />
            <Field name="endDate" label="Data de término" type="date" min={start || dateAfter(0)} />
          </div>
          <div className="field-pair">
            <Field name="destination" label="Cidade" emptyOption="Escolha uma cidade" onChange={setCity}>
              {states.map((state) => (
                <optgroup key={state.code} label={state.name}>
                  {state.destinations.map((item) => (
                    <option key={item.slug} value={`${item.name}, ${item.state}`}>
                      {item.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Field>
            <Field
              // Trocar a cidade limpa o hotel escolhido.
              key={city}
              name="hotel"
              label="Hotel de preferência"
              options={hotels.map((hotel) => hotel.name)}
              emptyOption={city ? 'Qualquer hotel da cidade' : 'Escolha antes a cidade'}
              disabled={!city}
            />
          </div>
          <div className="field-pair">
            <Field name="type" label="Tipo de evento" options={eventTypes} emptyOption="Escolha um tipo" />
            <Field name="guests" label="Número de participantes" inputMode="numeric" />
          </div>
          <Field name="schedule" label="Horário" hint="Por exemplo, das 9h às 18h." />
          <Field name="message" label="Outros detalhes (opcional)" type="textarea" />
        </fieldset>
      </SiteForm>
    </FormPage>
  )
}
