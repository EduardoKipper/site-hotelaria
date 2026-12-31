import { useEffect, useRef } from 'react'
import type { Hotel } from '../../shared/content.ts'
import { BookingForm } from './BookingForm.tsx'

/** Janela de reserva. Existe só enquanto está aberta, então começa sempre com o hotel da página atual. */
export function BookingDialog({ hotel, onClose }: { hotel?: Hotel; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  const close = () => dialog.current?.close()

  return (
    <dialog
      ref={dialog}
      className="booking-dialog"
      aria-labelledby="titulo-da-reserva"
      onClose={onClose}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="booking-panel">
        <div className="booking-title">
          <h2 id="titulo-da-reserva">Reserve sua estadia</h2>
          <button type="button" className="menu-button" onClick={close}>
            Fechar
          </button>
        </div>
        <BookingForm className="booking" initialHotel={hotel} onDone={close} />
      </div>
    </dialog>
  )
}
