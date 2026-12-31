import { site } from '../data/site.ts'

// TODO: formulário para parceiros, depois de definido o servidor.
export function Partners() {
  return (
    <>
      <h1>Seja nosso parceiro</h1>
      <p>{site.texts.partnersIntro}</p>
    </>
  )
}
