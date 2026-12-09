const header = document.querySelector<HTMLElement>('.site-header')
if (header) {
  const dropdowns = [...header.querySelectorAll<HTMLElement>('.nav-dropdown')]
  const toggle = header.querySelector<HTMLButtonElement>('.mobile-menu-toggle')!
  const navigation = header.querySelector<HTMLElement>('.main-navigation')!
  const setDropdown = (open: HTMLElement | null) => {
    for (const dropdown of dropdowns) {
      dropdown.querySelector('button')!.setAttribute('aria-expanded', String(dropdown === open))
      dropdown.querySelector<HTMLElement>('.dropdown-panel')!.hidden = dropdown !== open
    }
  }
  const setMobile = (open: boolean) => {
    navigation.classList.toggle('mobile-open', open)
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    toggle.querySelectorAll<HTMLElement>('.figma-icon').forEach((icon, index) => { icon.hidden = index === (open ? 0 : 1) })
  }
  const close = () => { setDropdown(null); setMobile(false) }

  toggle.addEventListener('click', () => setMobile(toggle.getAttribute('aria-expanded') !== 'true'))
  for (const dropdown of dropdowns) {
    const button = dropdown.querySelector('button')!
    button.addEventListener('click', () => setDropdown(button.getAttribute('aria-expanded') === 'true' ? null : dropdown))
  }
  header.querySelectorAll('.main-navigation a').forEach(link => link.addEventListener('click', close))
  document.addEventListener('pointerdown', event => { if (!header.contains(event.target as Node)) close() })
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close() })
}
