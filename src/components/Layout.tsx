import { domAnimation, LazyMotion } from 'motion/react'
import { useState, type CSSProperties } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useMatch } from 'react-router'
import { findHotel } from '../data/catalog.ts'
import { site } from '../data/site.ts'
import { textureClass, textureVars } from './texture.ts'
import { Icon } from './Icon.tsx'
import { BookingDialog } from './BookingDialog.tsx'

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
  '--dark': site.theme.dark,
  '--shade': site.theme.shade,
  '--primary': site.theme.primary,
  '--on-primary': site.theme.onPrimary,
  '--accent': site.theme.accent,
  ...textureVars(site.texture),
} as CSSProperties

/** O que as páginas recebem do layout, com useOutletContext. */
export type LayoutContext = { openBooking: () => void }

export function Layout() {
  const [booking, setBooking] = useState(false)
  const hotel = findHotel(useMatch('/hoteis/:slug')?.params.slug)
  const openBooking = () => setBooking(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <LazyMotion features={domAnimation} strict>
      <div className={`site ${textureClass(site.texture)}`} style={themeVars}>
        <a className="skip-link" href="#conteudo">
          Ir para o conteúdo
        </a>
        <header
          className="header"
          onKeyDown={(event) => {
            if (event.key === 'Escape') closeMenu()
          }}
        >
          <Link className="brand" to="/" onClick={closeMenu}>
            {site.brand}
          </Link>
          <button
            type="button"
            className="menu-button"
            aria-expanded={menuOpen}
            aria-controls="menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? 'Fechar' : 'Menu'}
          </button>
          <nav id="menu" className={menuOpen ? 'open' : ''} aria-label="Principal">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} onClick={closeMenu}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <button type="button" className="button gold reserve" onClick={openBooking}>
            <Icon name="calendar" />
            Reservar
          </button>
        </header>
        <main id="conteudo" tabIndex={-1}>
          <Outlet context={{ openBooking } satisfies LayoutContext} />
        </main>
        <footer className="footer">
          <div className="wrap">
            <Link className="brand" to="/">
              {site.brand}
            </Link>
            <nav aria-label="Páginas">
              {links.map((link) => (
                <Link key={link.to} to={link.to}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <nav aria-label="Redes sociais">
              {site.social.map((item) => (
                <a key={item.name} href={item.url} target="_blank" rel="noreferrer">
                  {item.name}
                </a>
              ))}
            </nav>
            <p>{site.texts.footerNote}</p>
          </div>
        </footer>
        {booking && <BookingDialog hotel={hotel} onClose={() => setBooking(false)} />}
        <ScrollRestoration
          getKey={(location) => (location.key === 'default' ? location.pathname + location.hash : location.key)}
        />
      </div>
    </LazyMotion>
  )
}
