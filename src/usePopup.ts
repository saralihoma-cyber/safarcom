import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export function usePopup() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open) return
    const host = ref.current
    const menu = host?.querySelector<HTMLElement>('.popup')
    if (!host || !menu) return
    const fit = () => {
      const view = window.visualViewport
      const bounds = host.getBoundingClientRect()
      const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0
      const top = view?.offsetTop ?? 0
      const below = top + (view?.height ?? window.innerHeight) - bounds.bottom - 16
      const above = bounds.top - Math.max(top, headerBottom) - 16
      menu.classList.toggle('popup-up', below < menu.offsetHeight && above >= menu.offsetHeight)
      menu.style.translate = ''
      const { left, right } = menu.getBoundingClientRect()
      const shift = Math.max(8 - left, Math.min(0, window.innerWidth - 8 - right))
      if (shift) menu.style.translate = `${shift}px`
    }
    fit()
    window.addEventListener('resize', fit)
    window.visualViewport?.addEventListener('resize', fit)
    return () => {
      window.removeEventListener('resize', fit)
      window.visualViewport?.removeEventListener('resize', fit)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) setOpen(false)
    }
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', close)
    }
  }, [open])
  return { open, setOpen, ref }
}
