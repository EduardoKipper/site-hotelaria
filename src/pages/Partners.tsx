import { PageHeader } from '../components/PageHeader.tsx'
import { site } from '../data/site.ts'

// TODO (etapa 2): formulário para fornecedores e agências.
export function Partners() {
  return <PageHeader title="Seja nosso parceiro" intro={site.texts.partnersIntro} />
}
