import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { bookingLink, dateAfter, MAX_ADULTS, MAX_CHILDREN, nextDay } from '../../shared/booking.ts'
import type { Hotel } from '../../shared/content.ts'
import type { Errors } from '../../shared/forms.ts'
import { HotelPicker } from './HotelPicker.tsx'
import { Icon } from './Icon.tsx'

type Props = {
  initialHotel?: Hotel
  /** Na página do hotel, não há o que escolher. */
  onlyThisHotel?: boolean
  className: string
  title?: string
  onDone?: () => void
}

export function BookingForm({ initialHotel, onlyThisHotel = false, className, title, onDone }: Props) {
  const [hotel, setHotel] = useState(initialHotel)
  const [checkin, setCheckin] = useState(() => dateAfter(0))
  const [checkout, setCheckout] = useState(() => dateAfter(1))
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [errors, setErrors] = useState<Errors>({})
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (Object.keys(errors).length > 0) form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
  }, [errors])

  function submit(event: FormEvent) {
    event.preventDefault()
    const found: Errors = {}
    if (!hotel) found.hotel = 'Escolha um hotel da lista.'
    if (!checkin || checkin < dateAfter(0)) found.checkin = 'Escolha a partir de hoje.'
    if (!checkout || checkout <= checkin) found.checkout = 'Escolha um dia depois da chegada.'
    setErrors(found)
    if (!hotel || Object.keys(found).length > 0) return
    window.open(bookingLink(hotel, { checkin, checkout, adults, children }), '_blank', 'noopener')
    onDone?.()
  }

  return (
    <form ref={form} className={className} onSubmit={submit} noValidate>
      {title && <h2>{title}</h2>}
      {!onlyThisHotel && (
        <HotelPicker
          hotel={hotel}
          onChange={(next) => {
            setHotel(next)
            setErrors({})
          }}
          error={errors.hotel}
        />
      )}
      <Labeled label="Chegada" error={errors.checkin}>
        {(field) => (
          <input
            {...field}
            type="date"
            min={dateAfter(0)}
            value={checkin}
            onChange={(event) => {
              const date = event.target.value
              setCheckin(date)
              if (date && checkout <= date) setCheckout(nextDay(date))
            }}
          />
        )}
      </Labeled>
      <Labeled label="Saída" error={errors.checkout}>
        {(field) => (
          <input
            {...field}
            type="date"
            min={checkin ? nextDay(checkin) : dateAfter(1)}
            value={checkout}
            onChange={(event) => setCheckout(event.target.value)}
          />
        )}
      </Labeled>
      <Labeled label="Adultos">
        {(field) => <Amount field={field} from={1} to={MAX_ADULTS} value={adults} onChange={setAdults} />}
      </Labeled>
      <Labeled label="Crianças">
        {(field) => <Amount field={field} from={0} to={MAX_CHILDREN} value={children} onChange={setChildren} />}
      </Labeled>
      <button className="button gold" type="submit">
        <Icon name="calendar" />
        Reservar
      </button>
      <p className="booking-note">
        {!hotel
          ? 'Escreva o nome do hotel ou da cidade e escolha na lista.'
          : hotel.bookingUrl
            ? 'A página de reservas do hotel abre em outra aba, com estes dados.'
            : 'O WhatsApp do hotel abre com estes dados na mensagem. É só enviar.'}
      </p>
    </form>
  )
}

type FieldAttributes = { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }

function Labeled({ label, error, children }: { label: string; error?: string; children: (field: FieldAttributes) => ReactNode }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined })}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

type AmountProps = { field: FieldAttributes; from: number; to: number; value: number; onChange: (value: number) => void }

function Amount({ field, from, to, value, onChange }: AmountProps) {
  return (
    <select {...field} value={value} onChange={(event) => onChange(Number(event.target.value))}>
      {Array.from({ length: to - from + 1 }, (_, index) => (
        <option key={index}>{from + index}</option>
      ))}
    </select>
  )
}
