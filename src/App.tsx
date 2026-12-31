import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Layout } from './components/Layout.tsx'
import { Careers } from './pages/Careers.tsx'
import { Destinations } from './pages/Destinations.tsx'
import { Events } from './pages/Events.tsx'
import { Home } from './pages/Home.tsx'
import { HotelDetails } from './pages/HotelDetails.tsx'
import { Hotels } from './pages/Hotels.tsx'
import { NotFound } from './pages/NotFound.tsx'
import { Partners } from './pages/Partners.tsx'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'hoteis', element: <Hotels /> },
      { path: 'hoteis/:slug', element: <HotelDetails /> },
      { path: 'destinos', element: <Destinations /> },
      { path: 'eventos', element: <Events /> },
      { path: 'trabalhe-conosco', element: <Careers /> },
      { path: 'seja-nosso-parceiro', element: <Partners /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
