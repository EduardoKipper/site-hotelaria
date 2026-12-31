/** Minúsculas e sem acentos, para comparar textos. */
export const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'pt-BR')

export const hotelCount = (total: number) => (total === 1 ? '1 hotel' : `${total} hotéis`)
export const destinationCount = (total: number) => (total === 1 ? '1 destino' : `${total} destinos`)

export const cityCount = (total: number) => (total === 1 ? '1 cidade' : `${total} cidades`)

export const slugify = (text: string) =>
  plain(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)

/** Diz se o texto tem todas as palavras da busca, sem ligar para acentos. */
export function matches(text: string, search: string) {
  const content = plain(text)
  return plain(search)
    .split(/\s+/)
    .every((word) => content.includes(word))
}
