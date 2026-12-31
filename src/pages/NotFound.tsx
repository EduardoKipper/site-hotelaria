import { Link } from 'react-router'

export function NotFound() {
  return (
    <>
      <h1>Página não encontrada</h1>
      <p>
        O endereço não existe ou mudou. <Link to="/hoteis">Ver todos os hotéis</Link>
      </p>
    </>
  )
}
