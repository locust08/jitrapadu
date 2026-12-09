const rows = [...document.querySelectorAll<HTMLElement>('.tower-faq-row')]
const set = (row: HTMLElement, open: boolean) => {
  row.dataset.open = String(open)
  for (const name of ['rounded-[16px]', 'bg-[#007cf8]', 'text-white']) row.classList.toggle(name, open)
  row.classList.toggle('text-[#102033]', !open)
  row.querySelector('button')!.setAttribute('aria-expanded', String(open))
  row.querySelector('.tower-faq-arrow')!.classList.toggle('text-[#e8f3ff]', open)
  const panel = row.querySelector<HTMLElement>('.tower-faq-panel')!
  panel.classList.toggle('is-open', open)
  panel.setAttribute('aria-hidden', String(!open))
  panel.inert = !open
}
for (const row of rows) row.querySelector('button')!.addEventListener('click', () => {
  const open = row.dataset.open !== 'true'
  for (const other of rows) set(other, other === row && open)
})
