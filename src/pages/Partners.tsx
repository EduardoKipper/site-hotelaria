import { checkPartner, partnerTypes } from '../../shared/forms.ts'
import { FormPage } from '../components/FormPage.tsx'
import { Field, SiteForm } from '../components/SiteForm.tsx'
import { site } from '../data/site.ts'

export function Partners() {
  return (
    <FormPage title="Seja nosso parceiro" intro={site.texts.partnersIntro} photo={site.partnersPhoto}>
      <SiteForm
        endpoint="/api/parceiros"
        check={checkPartner}
        submitLabel="Enviar proposta"
        consent="Autorizo a rede a guardar estes dados para responder à proposta."
        successTitle="Proposta enviada"
        successText="A equipe vai ler e responder por e-mail ou telefone."
      >
        <div className="field-pair">
          <Field name="company" label="Empresa" autoComplete="organization" />
          <Field name="type" label="Tipo de parceria" options={partnerTypes} emptyOption="Escolha um tipo" />
        </div>
        <Field name="name" label="Seu nome" autoComplete="name" />
        <div className="field-pair">
          <Field name="email" label="E-mail" type="email" autoComplete="email" />
          <Field name="phone" label="Telefone com DDD" type="tel" autoComplete="tel" />
        </div>
        <Field name="message" label="O que sua empresa oferece" type="textarea" />
      </SiteForm>
    </FormPage>
  )
}
