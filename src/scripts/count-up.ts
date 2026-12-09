const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const duration = 1400

for (const element of document.querySelectorAll<HTMLElement>('.count-up')) {
  const value = Number(element.dataset.countFinal)
  const output = element.firstElementChild as HTMLElement
  const show = (number: number) => { output.textContent = number.toLocaleString('en-MY') + (element.dataset.countSuffix ?? '') }
  let frame = 0
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    observer.disconnect()
    if (motion.matches) return
    const start = performance.now()
    show(0)
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      show(Math.round(value * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }, { threshold: .25 })
  motion.addEventListener('change', () => { if (motion.matches) { cancelAnimationFrame(frame); show(value) } })
  observer.observe(element)
}
