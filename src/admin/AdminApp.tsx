import { useEffect, useState } from 'react'
import { createBrowserRouter, Navigate, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import type { Content } from '../../shared/content.ts'
import { api } from './api.ts'
import { Colors } from './Colors.tsx'
import { ContentContext, loadContent } from './content.ts'
import { DestinationEditor, Destinations } from './Destinations.tsx'
import { HotelEditor, Hotels } from './Hotels.tsx'
import { Password } from './Password.tsx'
import { SignIn, type User } from './SignIn.tsx'
import { Spots } from './Spots.tsx'
import { Submissions } from './Submissions.tsx'
import { Texts } from './Texts.tsx'
import { TexturePage } from './TexturePage.tsx'
import './admin.css'

const links = [
  { to: '/hoteis', label: 'Hotéis' },
  { to: '/destinos', label: 'Destinos' },
  { to: '/pontos-turisticos', label: 'Pontos turísticos' },
  { to: '/textos', label: 'Textos e redes' },
  { to: '/cores', label: 'Cores' },
  { to: '/textura', label: 'Textura' },
  { to: '/eventos', label: 'Pedidos de evento' },
  { to: '/curriculos', label: 'Currículos' },
  { to: '/parceiros', label: 'Parceiros' },
  { to: '/senha', label: 'Trocar senha' },
]

const router = createBrowserRouter(
  [
    {
      element: <Frame />,
      children: [
        { path: 'hoteis', element: <Hotels /> },
        { path: 'hoteis/novo', element: <HotelEditor key="novo" /> },
        { path: 'hoteis/editar/:slug', element: <HotelEditor /> },
        { path: 'destinos', element: <Destinations /> },
        { path: 'destinos/novo', element: <DestinationEditor key="novo" /> },
        { path: 'destinos/editar/:slug', element: <DestinationEditor /> },
        {
          path: 'eventos',
          element: (
            <Submissions
              key="eventos"
              kind="pedidos-de-evento"
              title="Pedidos de evento"
              empty="Nenhum pedido chegou ainda. Eles vêm da página Eventos."
              count={(total) => (total === 1 ? '1 pedido' : `${total} pedidos`)}
            />
          ),
        },
        { path: 'textos', element: <Texts /> },
        { path: 'cores', element: <Colors /> },
        { path: 'textura', element: <TexturePage /> },
        { path: 'pontos-turisticos', element: <Spots /> },
        {
          path: 'curriculos',
          element: (
            <Submissions
              key="curriculos"
              kind="curriculos"
              title="Currículos"
              empty="Nenhum currículo chegou ainda. Eles vêm da página Trabalhe conosco."
              count={(total) => (total === 1 ? '1 currículo' : `${total} currículos`)}
            />
          ),
        },
        {
          path: 'parceiros',
          element: (
            <Submissions
              key="parceiros"
              kind="parceiros"
              title="Parceiros"
              empty="Nenhuma proposta chegou ainda. Elas vêm da página Seja nosso parceiro."
              count={(total) => (total === 1 ? '1 proposta' : `${total} propostas`)}
            />
          ),
        },
        { path: 'senha', element: <Password /> },
        { path: '*', element: <Navigate to="/hoteis" replace /> },
      ],
    },
  ],
  { basename: '/admin' },
)

function Frame() {
  const [failure, setFailure] = useState('')

  async function leave() {
    try {
      await api('POST', 'sair')
      location.assign('/admin')
    } catch (reason) {
      setFailure(reason instanceof Error ? reason.message : 'Não foi possível sair.')
    }
  }

  return (
    <div className="admin-frame">
      <header className="admin-menu">
        <a className="brand" href="/" target="_blank" rel="noreferrer">
          Ver o site
        </a>
        <nav aria-label="Admin">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={() => void leave()}>
          Sair
        </button>
        {failure && <p role="alert">{failure}</p>}
      </header>
      <main className="admin-main">
        <Outlet />
      </main>
      <ScrollRestoration getKey={(location) => (location.key === 'default' ? location.pathname : location.key)} />
    </div>
  )
}

type Session = { user: User | null; setup: boolean }

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [content, setContent] = useState<Content | null>(null)
  const [failure, setFailure] = useState('')
  const signedIn = Boolean(session?.user)

  useEffect(() => {
    api<Session>('GET', 'sessao').then(setSession, (reason: Error) => setFailure(reason.message))
  }, [])

  useEffect(() => {
    if (signedIn) loadContent().then(setContent, (reason: Error) => setFailure(reason.message))
  }, [signedIn])

  return (
    <div className="site admin">
      <meta name="robots" content="noindex" />
      {failure ? (
        <main className="sign-in">
          <p role="alert">{failure}</p>
        </main>
      ) : session && !session.user ? (
        <SignIn setup={session.setup} onSignIn={(user) => setSession({ user, setup: false })} />
      ) : content ? (
        <ContentContext value={{ content, reload: async () => setContent(await loadContent()) }}>
          <RouterProvider router={router} />
        </ContentContext>
      ) : (
        <main className="sign-in">
          <p role="status">Carregando…</p>
        </main>
      )}
    </div>
  )
}
