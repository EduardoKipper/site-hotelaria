import { createContext, useContext } from 'react'
import type { Content } from '../../shared/content.ts'

type Value = { content: Content; reload: () => Promise<void> }

export const ContentContext = createContext<Value | null>(null)

export function useContent() {
  const value = useContext(ContentContext)
  if (!value) throw new Error('useContent precisa ficar dentro do admin.')
  return value
}

export async function loadContent() {
  const response = await fetch('/api/conteudo', { cache: 'no-store' })
  if (!response.ok) throw new Error('O conteúdo não carregou.')
  return (await response.json()) as Content
}
