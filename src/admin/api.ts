import type { Errors } from '../../shared/forms.ts'

export class ApiError extends Error {
  errors: Errors
  constructor(message: string, errors: Errors = {}) {
    super(message)
    this.errors = errors
  }
}

/** Chama /api/admin. Em caso de falha, lança um ApiError com um texto pronto para mostrar. */
export async function api<T>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body: object = {}): Promise<T> {
  const response = await fetch(`/api/admin/${path}`, {
    method,
    cache: 'no-store',
    ...(method !== 'GET' && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  }).catch(() => {
    throw new ApiError('Sem conexão. Confira a internet e tente de novo.')
  })
  const result = await response.json().catch(() => ({}))
  if (response.ok) return result as T
  if (response.status === 401 && path !== 'entrar') {
    throw new ApiError('Sua sessão terminou. Abra o admin em outra aba, entre e tente de novo aqui.')
  }
  if (result.errors) throw new ApiError('Confira os campos marcados.', result.errors)
  throw new ApiError(result.error ?? 'Não foi possível concluir. Tente de novo.')
}
