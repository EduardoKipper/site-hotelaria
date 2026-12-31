// Rolagem cena por cena na home: uma rolada leva à próxima cena, centralizada.
// Só no computador, com tela larga e movimento permitido. Fora disso, a página rola normalmente.
export const sceneNames = ['Destinos', 'Reserva', 'Mapa', 'Regiões', 'Fale direto', 'Redes', 'Mais']
export const SCENES_QUERY = '(min-width: 1000px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)'

/** O que entra em movimento em cada cena. */
const entering = [
  ['.hero-text > *', '.window'],
  ['.booking.bar'],
  ['.map-top > *', '.map-filters', '.map', '.map-panel'],
  ['.regions h2', '.band'],
  [],
  ['.social-top > *', '.social-strip'],
  ['.more a', '.footer .wrap > *'],
]

const MAP = 2

export class Scenes {
  private root: HTMLElement
  private onScene: (index: number) => void
  private stopListening = new AbortController()
  private frame = 0
  private busy = false
  private speed = 1
  private began = 0
  private ended = 0
  private direction = 1
  private current = 0
  private wait = 0
  private last = { at: 0, size: 0, inner: false }
  private touch: { x: number; y: number; done: boolean } | null = null

  constructor(root: HTMLElement, onScene: (index: number) => void) {
    this.root = root
    this.onScene = onScene
    const { signal } = this.stopListening
    addEventListener('wheel', this.wheel, { passive: false, signal })
    addEventListener('keydown', this.key, { signal })
    addEventListener('touchstart', this.touchStart, { passive: true, signal })
    addEventListener('touchmove', this.touchMove, { passive: false, signal })
    addEventListener('touchend', () => (this.touch = null), { signal })
    addEventListener('resize', this.resized, { signal })
    document.addEventListener('scrollend', (event) => event.target === document && this.settle(), { signal })
    this.frame = requestAnimationFrame(() => this.settle())
  }

  stop() {
    cancelAnimationFrame(this.frame)
    clearTimeout(this.wait)
    this.stopListening.abort()
  }

  goToMap() {
    this.go(MAP)
  }

  go(index: number, quick = false) {
    const stops = this.stops()
    if (index < 0 || index >= stops.length) return
    cancelAnimationFrame(this.frame)
    const from = scrollY
    const to = stops[index]
    this.show(index)
    if (Math.abs(to - from) < 2) {
      this.busy = false
      return
    }
    const time = quick ? 500 : Math.abs(to - from) > innerHeight * 1.5 ? 1700 : 950
    this.direction = Math.sign(to - from)
    this.busy = true
    this.speed = 1
    this.began = performance.now()
    if (!quick) this.enter(index, time)
    let elapsed = 0
    let before = this.began
    const step = (now: number) => {
      elapsed += Math.min(now - before, 100) * this.speed
      before = now
      const part = Math.min(Math.max(elapsed / time, 0), 1)
      scrollTo({ top: from + ((to - from) * (1 - Math.cos(Math.PI * part))) / 2, behavior: 'instant' })
      if (part < 1) {
        this.frame = requestAnimationFrame(step)
        return
      }
      this.busy = false
      this.ended = performance.now()
    }
    this.frame = requestAnimationFrame(step)
  }

  private show(index: number) {
    this.current = index
    this.onScene(index)
  }

  /** Onde a página para em cada cena. */
  private stops() {
    const height = innerHeight
    const find = (selector: string) => this.root.querySelector<HTMLElement>(selector)
    const top = (element: HTMLElement) => element.getBoundingClientRect().top + scrollY
    const middle = (element: HTMLElement) => top(element) + (element.offsetHeight - height) / 2
    const end = document.documentElement.scrollHeight - height
    const at = (selector: string, place: (element: HTMLElement) => number) => {
      const element = find(selector)
      return element ? place(element) : NaN
    }
    const all = [
      0,
      at('.booking.bar', middle),
      at('#destinos', top),
      at('.regions', top),
      at('.interlude', (element) => top(element) + element.offsetHeight - height),
      at('.social', middle),
      end,
    ].map((stop) => Math.round(Math.min(end, Math.max(0, stop))))
    // Uma parte que não existe na página fica no lugar da anterior e é pulada.
    return all.map((stop, index) => (Number.isNaN(stop) ? all.slice(0, index).findLast((item) => !Number.isNaN(item))! : stop))
  }

  private nearest() {
    const stops = this.stops()
    return stops.reduce((best, stop, index) => (Math.abs(stop - scrollY) < Math.abs(stops[best] - scrollY) ? index : best), 0)
  }

  private next(direction: number) {
    const stops = this.stops()
    return direction > 0
      ? stops.findIndex((stop) => stop > scrollY + 3)
      : stops.findLastIndex((stop) => stop < scrollY - 3)
  }

  private enter(index: number, time: number) {
    const elements = entering[index].flatMap((selector) => [...this.root.querySelectorAll(selector)])
    elements.forEach((element, order) =>
      element.animate(
        [
          { opacity: 0, translate: `0 ${this.direction * 5}rem` },
          { opacity: 1, translate: '0 0' },
        ],
        {
          duration: 800,
          delay: time * 0.35 + Math.min(order, 7) * 70,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        },
      ),
    )
  }

  /** O painel do estado e a lista da busca rolam por dentro. Enquanto têm o que mostrar, a cena não muda. */
  private inner(target: EventTarget | null, direction: number) {
    const box = target instanceof Element && target.closest('.map-panel, .picker-list')
    if (!box || box.scrollHeight <= box.clientHeight + 2) return false
    if (direction > 0) return box.scrollTop + box.clientHeight < box.scrollHeight - 2
    return direction < 0 ? box.scrollTop > 2 : true
  }

  /** Com a janela de reserva aberta, a página atrás não se move. */
  private blocked = () => document.querySelector('dialog[open]') !== null

  private wheel = (event: WheelEvent) => {
    if (this.blocked() || event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
    const size = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 40 : 1)
    const direction = Math.sign(event.deltaY)
    const pause = event.timeStamp - this.last.at > 160
    const legacy = (event as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY
    const notch = legacy ? Math.abs(legacy) % 120 === 0 : event.deltaMode === 1
    // A inércia do touchpad só diminui. Um valor que cresce é um movimento novo.
    const fresh = notch || pause || size > this.last.size * 1.5 + 4
    const inner = !this.busy && this.inner(event.target, direction)
    const held = this.last.inner && !pause
    this.last = { at: event.timeStamp, size, inner: inner || held }
    if (inner) return
    event.preventDefault()
    if (held || !fresh) return
    if (this.busy) {
      if (direction === -this.direction) this.go(this.next(direction))
      else if (performance.now() - this.began > 550) this.speed = 2.2
    } else if (performance.now() - this.ended > 120) this.go(this.next(direction))
  }

  private key = (event: KeyboardEvent) => {
    const target = event.target instanceof Element ? event.target : null
    if (this.blocked() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    if (target?.closest('input, textarea, select')) return
    const space = event.key === ' ' && !target?.closest('button, a')
    const down = ['ArrowDown', 'PageDown'].includes(event.key) || (space && !event.shiftKey)
    const up = ['ArrowUp', 'PageUp'].includes(event.key) || (space && event.shiftKey)
    const direction = down ? 1 : up ? -1 : 0
    if (!direction && event.key !== 'Home' && event.key !== 'End') return
    if (direction && this.inner(target, direction)) return
    event.preventDefault()
    if (this.busy) return
    this.go(direction ? this.next(direction) : event.key === 'Home' ? 0 : sceneNames.length - 1)
  }

  private touchStart = (event: TouchEvent) => {
    const free = event.touches.length === 1 && !this.blocked() && !this.inner(event.target, 0)
    this.touch = free ? { x: event.touches[0].clientX, y: event.touches[0].clientY, done: false } : null
  }

  private touchMove = (event: TouchEvent) => {
    const { touch } = this
    if (!touch || event.touches.length > 1) return
    const x = touch.x - event.touches[0].clientX
    const y = touch.y - event.touches[0].clientY
    if (!touch.done && Math.abs(x) > Math.abs(y)) return
    if (event.cancelable) event.preventDefault()
    if (touch.done || this.busy || Math.abs(y) < 18) return
    touch.done = true
    this.go(this.next(Math.sign(y)))
  }

  /** Quando a rolagem para entre duas cenas, como ao arrastar a barra, vai até a mais próxima. */
  private settle() {
    if (this.busy || this.touch) return
    const index = this.nearest()
    this.show(index)
    if (Math.abs(this.stops()[index] - scrollY) > 3) this.go(index, true)
  }

  private resized = () => {
    clearTimeout(this.wait)
    this.wait = setTimeout(() => {
      if (!this.busy) scrollTo({ top: this.stops()[this.current], behavior: 'instant' })
    }, 200) as unknown as number
  }
}
