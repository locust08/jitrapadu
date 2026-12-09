// Category tabs, CSR year filter and pagination. Every story is in the page; this shows the right ones.
document.querySelectorAll<HTMLButtonElement>('.archive-filters button').forEach(button =>
  button.addEventListener('click', () => location.assign(button.dataset.href!)))

const results = document.querySelector<HTMLElement>('.archive-results')
if (results) {
  const perPage = Number(results.dataset.perPage)
  const cards = [...results.querySelectorAll<HTMLElement>('.post-card')]
  const nav = results.querySelector<HTMLElement>('.archive-pagination')!
  const previous = nav.querySelector<HTMLButtonElement>('[data-page="previous"]')!
  const next = nav.querySelector<HTMLButtonElement>('[data-page="next"]')!
  const select = document.querySelector<HTMLSelectElement>('.archive-year-filter select')
  const template = nav.querySelector<HTMLButtonElement>('[data-page="1"]')!
  let page = 1

  const render = () => {
    const year = select?.value ?? 'All'
    const matching = cards.filter(card => year === 'All' || card.dataset.year === year)
    const visible = matching.slice((page - 1) * perPage, page * perPage)
    for (const card of cards) card.hidden = !visible.includes(card)
    const pages = Math.ceil(matching.length / perPage)
    const where = year !== 'All' ? ` in ${year}` : results.dataset.category ? ` in ${results.dataset.category}` : ''
    results.querySelector('.result-count')!.textContent = `${matching.length} ${matching.length === 1 ? 'story' : 'stories'}${where}`
    results.querySelector<HTMLElement>('.archive-empty')!.hidden = matching.length > 0
    nav.hidden = pages < 2
    nav.querySelectorAll('[data-page]:not([data-page="previous"]):not([data-page="next"])').forEach(button => button.remove())
    for (let number = 1; number <= pages; number++) {
      const button = template.cloneNode() as HTMLButtonElement
      button.dataset.page = String(number)
      button.textContent = String(number)
      button.toggleAttribute('aria-current', false)
      if (number === page) button.setAttribute('aria-current', 'page')
      next.before(button)
    }
    previous.disabled = page === 1
    next.disabled = page >= pages
  }

  nav.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-page]')
    if (!button) return
    const value = button.dataset.page!
    page = value === 'previous' ? page - 1 : value === 'next' ? page + 1 : Number(value)
    render()
    results.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
  })
  select?.addEventListener('change', () => { page = 1; render() })
}
