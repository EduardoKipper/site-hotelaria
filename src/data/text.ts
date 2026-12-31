/** Minúsculas e sem acentos, para comparar textos. */
export const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'pt-BR')

export const hotelCount = (total: number) => (total === 1 ? '1 hotel' : `${total} hotéis`)
export const destinationCount = (total: number) => (total === 1 ? '1 destino' : `${total} destinos`)
