import { Link } from 'react-router'
import { PageHeader } from '../components/PageHeader.tsx'

export function NotFound() {
  return (
    <>
      <PageHeader title="Página não encontrada" intro="O endereço não existe ou mudou." />
      <p className="wrap section">
        <Link className="button" to="/hoteis">
          Ver todos os hotéis
        </Link>
      </p>
    </>
  )
}
