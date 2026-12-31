import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout.tsx'
import { Careers } from './pages/Careers.tsx'
import { Destinations } from './pages/Destinations.tsx'
import { Events } from './pages/Events.tsx'
import { Home } from './pages/Home.tsx'
import { HotelDetails } from './pages/HotelDetails.tsx'
import { Hotels } from './pages/Hotels.tsx'
import { NotFound } from './pages/NotFound.tsx'
import { Partners } from './pages/Partners.tsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="hoteis" element={<Hotels />} />
        <Route path="hoteis/:slug" element={<HotelDetails />} />
        <Route path="destinos" element={<Destinations />} />
        <Route path="eventos" element={<Events />} />
        <Route path="trabalhe-conosco" element={<Careers />} />
        <Route path="seja-nosso-parceiro" element={<Partners />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
