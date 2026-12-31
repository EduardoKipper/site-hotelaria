import type { Content } from '../../shared/content.ts'

const response = await fetch('/api/conteudo')
if (!response.ok) throw new Error(`O conteúdo não carregou (${response.status}).`)

/** Todo o conteúdo do site, lido do banco uma vez, antes de a página aparecer. */
export const content = (await response.json()) as Content
