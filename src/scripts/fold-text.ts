// Paper-fold motion follows React Bits Fold Text (David Haz): https://reactbits.dev/text-animations/fold-text
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')

export function foldText(element: HTMLElement): () => void {
  let observer: IntersectionObserver | undefined
  const update = () => {
    observer?.disconnect()
    if (preference.matches) { element.dataset.foldState = 'visible'; return }
    if (element.dataset.foldState === 'visible') return
    element.dataset.foldState = 'waiting'
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        element.dataset.foldState = 'visible'
        observer?.disconnect()
      }
    }, { threshold: 0, rootMargin: '0px 0px -20px 0px' })
    observer.observe(element)
  }
  update()
  preference.addEventListener('change', update)
  return () => { observer?.disconnect(); preference.removeEventListener('change', update) }
}

document.querySelectorAll<HTMLElement>('.fold-text').forEach(foldText)
