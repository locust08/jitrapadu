for (const card of document.querySelectorAll<HTMLElement>('.purpose-card')) {
  const toggle = () => {
    const open = card.dataset.expanded !== 'true'
    card.dataset.expanded = String(open)
    card.setAttribute('aria-expanded', String(open))
  }
  card.addEventListener('click', toggle)
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle() }
  })
}

const track = document.querySelector<HTMLElement>('.about-milestone-track')
const arrows = [...document.querySelectorAll<HTMLButtonElement>('.about-milestone-arrows button')]
if (track) {
  const update = () => {
    const ends = [track.scrollLeft <= 1, track.scrollLeft >= track.scrollWidth - track.clientWidth - 1]
    arrows.forEach((arrow, index) => {
      arrow.disabled = ends[index]
      arrow.style.opacity = ends[index] ? '0.4' : '1'
      arrow.style.cursor = ends[index] ? 'default' : 'pointer'
    })
  }
  for (const arrow of arrows) arrow.addEventListener('click', () => {
    const card = track.firstElementChild as HTMLElement | null
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
    track.scrollBy({ left: Number(arrow.dataset.direction) * ((card?.offsetWidth || 417.5) + gap), behavior: 'smooth' })
  })
  track.addEventListener('scroll', update)
  new ResizeObserver(update).observe(track)
}
