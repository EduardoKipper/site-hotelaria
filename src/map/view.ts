/** O que o mapa mostra. Sem região e sem estado, é o Brasil inteiro. */
export type MapView = {
  region: string
  state: string
  city: string
  /** Cidade de onde a pessoa veio, para desenhar o caminho até a escolhida. */
  from?: string
  /** Nome do ponto turístico escolhido. */
  spot: string
}
