const nav = document.querySelector('nav')
const menu = document.querySelector('aside')
const toggle = document.querySelector('.toggle')
const mobile = matchMedia('(max-width:980px)')

function link(target, label) {
  const a = document.createElement('a')
  a.href = '#' + target.id
  if (label) {
    const span = document.createElement('span')
    span.textContent = label
    a.append(span)
  }
  return a
}

// Оглавление строится по заголовкам ленты.
const sections = Array.from(document.querySelectorAll('main section'), (section) => {
  const row = document.createElement('div')
  const title = link(section, '')
  const label = document.createElement('span')
  label.textContent = section.querySelector('h2').textContent
  title.append(label)
  const count = document.createElement('small')
  const sub = document.createElement('div')
  sub.className = 'sub'
  const items = Array.from(section.querySelectorAll('.copy:not([data-skip])'), (block) => {
    const a = link(block, block.dataset.label || block.querySelector('h3').textContent)
    sub.append(a)
    return { block, a }
  })
  count.textContent = items.length
  title.append(count)
  row.append(title, sub)
  nav.append(row)
  return { section, row, items }
})

let current, selected
// Выбираем последний заголовок, который прошёл верхнюю границу чтения.
function syncNavigation() {
  const active =
    sections.findLast((entry) => entry.section.getBoundingClientRect().top <= 90) || sections[0]
  const item =
    active.items.findLast(
      (entry) =>
        entry.block.getBoundingClientRect().top <= Math.min(130, Math.max(90, innerHeight * 0.2)),
    ) || active.items[0]
  if (current === active && selected === item) return
  current?.row.classList.remove('active')
  selected?.a.removeAttribute('aria-current')
  active.row.classList.add('active')
  item?.a.setAttribute('aria-current', 'location')
  current = active
  selected = item
  revealCurrent()
}
function revealCurrent() {
  if (!menu.clientHeight || !current) return
  const rect = (selected?.a || current.row).getBoundingClientRect()
  if (rect.bottom > menu.getBoundingClientRect().bottom || rect.top < menu.offsetTop)
    menu.scrollTop = current.row.offsetTop - 60
}
addEventListener('scroll', syncNavigation, { passive: true })
addEventListener('resize', syncNavigation)
syncNavigation()

function setMenu(open) {
  toggle.setAttribute('aria-expanded', open)
  toggle.textContent = open ? 'Закрыть' : 'Меню'
  document.querySelector('main').inert = open
  if (open) revealCurrent()
}
toggle.onclick = () => setMenu(toggle.getAttribute('aria-expanded') !== 'true')
mobile.onchange = () => setMenu(false)
document.addEventListener('click', (event) => {
  if (event.target !== toggle && (!menu.contains(event.target) || event.target.closest('a')))
    setMenu(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    toggle.focus()
  }
})

for (const gallery of document.querySelectorAll('.gallery')) {
  const buttons = gallery.querySelectorAll('[data-src]')
  const image = gallery.querySelector('img')
  for (const button of buttons)
    button.onclick = () => {
      for (const tab of buttons) tab.setAttribute('aria-pressed', tab === button)
      image.src = button.dataset.src
      image.alt = button.textContent
    }
}

const statusBox = document.querySelector('output')
let timer
for (const button of document.querySelectorAll('[data-copy]')) {
  button.onclick = async () => {
    const value = button.textContent.replace(
      /^RGB (.*)/,
      (_, numbers) => 'rgb(' + numbers.split(' ').join(', ') + ')',
    )
    try {
      await navigator.clipboard.writeText(value)
      statusBox.textContent = 'Скопировано · ' + value
    } catch {
      // При локальном запуске браузер может запретить Clipboard API.
      const field = document.createElement('textarea')
      field.value = value
      document.body.append(field)
      field.select()
      statusBox.textContent = document.execCommand('copy')
        ? 'Скопировано'
        : 'Скопируйте вручную · ' + value
      field.remove()
      button.focus()
    }
    clearTimeout(timer)
    timer = setTimeout(() => (statusBox.textContent = ''), 2000)
  }
}

// Для file:// используем встроенные копии файлов для скачивания.
if (location.protocol === 'file:' && document.querySelector('a[download]')) {
  const script = document.createElement('script')
  script.src = 'scripts/offline.js'
  document.head.append(script)
}
