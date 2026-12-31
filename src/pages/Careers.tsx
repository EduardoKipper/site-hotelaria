import { site } from '../data/site.ts'

// TODO: formulário com envio de currículo, depois de definido o servidor.
export function Careers() {
  return (
    <>
      <h1>Trabalhe conosco</h1>
      <p>{site.texts.careersIntro}</p>
    </>
  )
}
