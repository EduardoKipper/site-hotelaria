import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/marcellus/latin-400.css'
import '@fontsource-variable/hanken-grotesk/wght.css'
import './styles/global.css'

const root = document.getElementById('root')!
const isAdmin = /^\/admin(\/|$)/.test(location.pathname)

try {
  const { default: App } = await (isAdmin ? import('./admin/AdminApp.tsx') : import('./App.tsx'))
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
} catch (error) {
  console.error(error)
  createRoot(root).render(
    <main className="load-failure">
      <h1>O site não abriu</h1>
      <p>Confira sua conexão e tente de novo em alguns instantes.</p>
      <button type="button" onClick={() => location.reload()}>
        Tentar de novo
      </button>
    </main>,
  )
}
