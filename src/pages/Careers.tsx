import { areas, checkApplication } from '../../shared/forms.ts'
import { FormPage } from '../components/FormPage.tsx'
import { Field, SiteForm } from '../components/SiteForm.tsx'
import { hotels } from '../data/catalog.ts'
import { site } from '../data/site.ts'
import { byName } from '../../shared/text.ts'

const hotelNames = [...hotels].sort(byName).map((hotel) => hotel.name)

export function Careers() {
  return (
    <FormPage title="Trabalhe conosco" intro={site.texts.careersIntro} photo={site.careersPhoto}>
      <SiteForm
        endpoint="/api/curriculos"
        check={checkApplication}
        submitLabel="Enviar currículo"
        consent="Autorizo a rede a guardar meus dados e meu currículo para processos seletivos."
        successTitle="Currículo enviado"
        successText="Se houver uma vaga para o seu perfil, a equipe entra em contato por e-mail ou telefone."
      >
        <Field name="name" label="Nome completo" autoComplete="name" />
        <div className="field-pair">
          <Field name="email" label="E-mail" type="email" autoComplete="email" />
          <Field name="phone" label="Telefone com DDD" type="tel" autoComplete="tel" />
        </div>
        <div className="field-pair">
          <Field name="area" label="Área" options={areas} emptyOption="Escolha uma área" />
          <Field
            name="hotel"
            label="Hotel (opcional)"
            options={hotelNames}
            emptyOption="Qualquer hotel"
          />
        </div>
        <Field name="resume" label="Currículo" type="file" accept="application/pdf,.pdf" hint="PDF de até 2 MB." />
        <Field name="message" label="Mensagem (opcional)" type="textarea" />
      </SiteForm>
    </FormPage>
  )
}
