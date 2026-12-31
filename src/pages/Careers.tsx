import { PageHeader } from '../components/PageHeader.tsx'
import { site } from '../data/site.ts'

// TODO (etapa 2): formulário com envio de currículo.
export function Careers() {
  return <PageHeader title="Trabalhe conosco" intro={site.texts.careersIntro} />
}
