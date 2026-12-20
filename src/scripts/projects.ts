const filters = document.querySelector<HTMLElement>('#filters')!
const query = document.querySelector<HTMLInputElement>('#query')!
const language = document.querySelector<HTMLSelectElement>('#language')!
const sort = document.querySelector<HTMLSelectElement>('#sort')!
const clear = document.querySelector<HTMLButtonElement>('#clear')!
const views = document.querySelector<HTMLElement>('#views')!
const count = document.querySelector<HTMLOutputElement>('#count')!
const empty = document.querySelector<HTMLElement>('#empty')!
const results = document.querySelector<HTMLElement>('#projects')!

const normalize = (value: string) => value.normalize('NFKC').toLowerCase()

// Keep the original push order as the default and as the tie-breaker for other sorts.
const projects = Array.from(results.querySelectorAll('article'), card => {
  const name = card.querySelector('h3')!.textContent.trim()
  const description = card.querySelector('p')?.textContent
  return {
    card,
    name,
    language: card.dataset.language || 'none',
    stars: Number(card.dataset.stars),
    forks: Number(card.dataset.forks),
    text: normalize([name, description, card.dataset.language].join(' ')),
  }
})

function filterProjects() {
  const terms = normalize(query.value).trim().split(/\s+/).filter(Boolean)
  const filtered = terms.length > 0 || !!language.value
  let visible = 0
  for (const project of projects) {
    const matchesLanguage = !language.value || project.language === language.value
    project.card.hidden = !matchesLanguage || !terms.every(term => project.text.includes(term))
    if (!project.card.hidden) visible++
  }
  count.value = filtered ? `${visible} / ${projects.length}` : String(visible)
  clear.hidden = !filtered
  empty.hidden = visible > 0
}

function sortProjects() {
  const ordered = projects.slice()
  switch (sort.value) {
    case 'stars': ordered.sort((a, b) => b.stars - a.stars); break
    case 'forks': ordered.sort((a, b) => b.forks - a.forks); break
    case 'name': ordered.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })); break
  }
  results.replaceChildren(...ordered.map(project => project.card))
}

function setView(view: string) {
  results.dataset.view = view
  for (const button of views.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.value === view))
  }
}

function saveState() {
  const url = new URL(location.href)
  const params = {
    q: query.value.trim(),
    language: language.value,
    sort: sort.value === 'pushed' ? '' : sort.value,
    view: results.dataset.view === 'list' ? 'list' : '',
  }
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  if (url.href !== location.href) history.replaceState(history.state, '', url)
}

const params = new URLSearchParams(location.search)
query.value = params.get('q') ?? ''
for (const select of [language, sort]) {
  select.value = params.get(select.id) ?? ''
  if (select.selectedIndex < 0) select.selectedIndex = 0
}
setView(params.get('view') === 'list' ? 'list' : 'grid')
if (sort.value !== 'pushed') sortProjects()
filterProjects()

function updateFilters() {
  filterProjects()
  saveState()
}

query.addEventListener('input', updateFilters)
language.addEventListener('change', updateFilters)
sort.addEventListener('change', () => {
  sortProjects()
  saveState()
})
for (const button of views.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    setView(button.value)
    saveState()
  })
}
clear.addEventListener('click', () => {
  query.value = language.value = ''
  updateFilters()
  query.focus()
})

if (projects.length) filters.hidden = views.hidden = false
