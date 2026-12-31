import { useEffect, type CSSProperties } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { site } from '../data/site.ts'

const links = [
  { to: '/hoteis', label: 'Hotéis' },
  { to: '/destinos', label: 'Destinos' },
  { to: '/eventos', label: 'Eventos' },
  { to: '/trabalhe-conosco', label: 'Trabalhe conosco' },
  { to: '/seja-nosso-parceiro', label: 'Seja nosso parceiro' },
]

const themeVars = {
  '--background': site.theme.background,
  '--surface': site.theme.surface,
  '--text': site.theme.text,
  '--primary': site.theme.primary,
  '--on-primary': site.theme.onPrimary,
  '--accent': site.theme.accent,
} as CSSProperties

export function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="site" style={themeVars}>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="header">
        <Link className="brand" to="/">
          {site.brand}
        </Link>
        <nav aria-label="Principal">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="footer">{site.brand}</footer>
    </div>
  )
}
