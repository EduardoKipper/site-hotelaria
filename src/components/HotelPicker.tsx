import { useId, useState, type KeyboardEvent } from 'react'
import { findDestination, searchHotels } from '../data/catalog.ts'
import type { Hotel } from '../../shared/content.ts'

const MAX_OPTIONS = 8

const place = (hotel: Hotel) => {
  const destination = findDestination(hotel.destination)
  return destination ? `${destination.name}, ${destination.state}` : ''
}

type Props = {
  hotel: Hotel | undefined
  onChange: (hotel: Hotel | undefined) => void
  error?: string
  label?: string
  placeholder?: string
}

/** Campo que sugere hotéis enquanto a pessoa escreve o nome, a cidade ou o estado. */
export function HotelPicker({
  hotel,
  onChange,
  error,
  label = 'Hotel ou cidade',
  placeholder = 'Para onde você vai?',
}: Props) {
  const id = useId()
  const [text, setText] = useState(hotel?.name ?? '')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  // Com um hotel já escolhido, abrir a lista mostra todos de novo.
  const found = searchHotels(hotel ? '' : text, '')
  const options = found.slice(0, MAX_OPTIONS)

  function choose(next: Hotel) {
    onChange(next)
    setText(next.name)
    setOpen(false)
    setActive(-1)
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (!open) setOpen(true)
      else if (options.length > 0) setActive((Math.max(active, step > 0 ? -1 : 0) + step + options.length) % options.length)
    } else if (event.key === 'Enter' && open && options[active]) {
      event.preventDefault()
      choose(options[active])
    } else if (event.key === 'Escape' && open) {
      // Fecha só a lista, não a janela de reserva.
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
  }

  return (
    <div className="field picker">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        autoComplete="off"
        placeholder={placeholder}
        value={text}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onFocus={(event) => event.target.select()}
        onClick={() => setOpen(true)}
        onKeyDown={handleKey}
        onChange={(event) => {
          setText(event.target.value)
          onChange(undefined)
          setOpen(true)
          setActive(-1)
        }}
        onBlur={() => {
          setOpen(false)
          if (!hotel && text.trim() && found.length === 1) choose(found[0])
        }}
      />
      {/* Sem isso, o toque na lista tiraria o foco do campo e a fecharia antes da escolha. */}
      <div className="picker-list" hidden={!open} onPointerDown={(event) => event.preventDefault()} onMouseDown={(event) => event.preventDefault()}>
        <ul id={`${id}-list`} role="listbox" aria-label="Hotéis">
          {options.map((option, index) => (
            <li
              key={option.slug}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              onClick={() => choose(option)}
            >
              <strong>{option.name}</strong>
              <span>{place(option)}</span>
            </li>
          ))}
        </ul>
        <p role="status">
          {found.length === 0 && 'Nenhum hotel encontrado. Tente outra cidade.'}
          {found.length > MAX_OPTIONS && `Mais ${found.length - MAX_OPTIONS}. Escreva a cidade ou o nome para achar.`}
        </p>
      </div>
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}
