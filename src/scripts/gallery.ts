import { foldText } from './fold-text'

type Detail = { title: string; location?: string; structure?: string; category: string; images: { src: string; alt: string }[] }

const dialog = document.querySelector<HTMLDialogElement>('.project-gallery')
if (dialog) {
  const find = <T extends Element = HTMLElement>(selector: string) => dialog.querySelector<T & HTMLElement>(selector)!
  const photo = find<HTMLImageElement>('.project-gallery-photo')
  const controls = find('.project-gallery-controls')
  const thumbnails = find('.project-gallery-thumbnails')
  const status = find('[role="status"]')
  let images: Detail['images'] = []
  let index = 0
  let opener: HTMLElement | null = null
  let stopFold: (() => void) | undefined

  const show = (next: number) => {
    if (!images.length) return
    index = (next + images.length) % images.length
    photo.src = images[index].src
    photo.alt = images[index].alt
    status.textContent = `Image ${index + 1} of ${images.length}`
    thumbnails.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
  }

  // Project names come from the editor, so every node is built with textContent.
  const title = (value: string) => {
    const wrapper = document.createElement('span')
    wrapper.className = 'fold-text'
    let word = 0
    for (const part of value.split(/(\s+)/).filter(Boolean)) {
      if (/^\s+$/.test(part)) { wrapper.append(part); continue }
      const outer = document.createElement('span'), piece = document.createElement('span'), shade = document.createElement('span')
      outer.className = 'fold-text-word'
      piece.className = 'fold-text-piece'
      piece.style.setProperty('--fold-index', String(word++))
      shade.className = 'fold-text-shade'
      shade.dataset.foldText = part
      shade.setAttribute('aria-hidden', 'true')
      piece.append(part, shade)
      outer.append(piece)
      wrapper.append(outer)
    }
    return wrapper
  }

  document.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLElement>('[data-project]')
    if (!button) return
    const detail = JSON.parse(button.dataset.project!) as Detail
    opener = button
    images = detail.images
    const heading = title(detail.title)
    find('h2').replaceChildren(heading)
    find('.project-gallery-category').textContent = detail.category
    find('[data-field="location"]').textContent = detail.location ?? ''
    find('[data-field="structure"]').textContent = detail.structure ?? ''
    controls.hidden = thumbnails.hidden = images.length < 2
    thumbnails.replaceChildren(...images.map((image, i) => {
      const thumb = document.createElement('button'), img = document.createElement('img')
      thumb.type = 'button'
      thumb.setAttribute('aria-label', `Show project image ${i + 1}`)
      img.src = image.src
      img.alt = ''
      thumb.append(img)
      thumb.addEventListener('click', () => show(i))
      return thumb
    }))
    photo.hidden = !images.length
    show(0)
    dialog.showModal()
    stopFold = foldText(heading)
  })

  find('.project-gallery-close').addEventListener('click', () => dialog.close())
  find('.project-gallery-copy a').addEventListener('click', () => dialog.close())
  controls.querySelectorAll<HTMLElement>('[data-step]').forEach(button => button.addEventListener('click', () => show(index + Number(button.dataset.step))))
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() })
  dialog.addEventListener('close', () => { stopFold?.(); opener?.focus() })
  dialog.addEventListener('keydown', event => {
    if (images.length < 2 || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return
    event.preventDefault()
    show(index + (event.key === 'ArrowRight' ? 1 : -1))
  })
}
