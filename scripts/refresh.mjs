import { readFile, writeFile } from 'node:fs/promises'

const endpoint = 'https://api.github.com/users/Neko7sora'
async function github(url, body) {
  const headers = process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}
  const response = await fetch(url, { method: body ? 'POST' : 'GET', body: JSON.stringify(body), headers, signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`GitHub ${url}: ${response.status}`)
  return response.json()
}

const { login, name, avatar_url, bio, location, hireable } = await github(endpoint)
const projects = []
const ids = []
for (let page = 1; projects.length < 100; page++) {
  const repos = await github(`${endpoint}/repos?type=owner&sort=pushed&direction=desc&per_page=100&page=${page}`)
  for (const repo of repos) {
    if (repo.private || repo.fork || repo.archived) continue
    const { name, description, language, stargazers_count, forks_count } = repo
    ids.push(repo.node_id)
    projects.push({ name, description, language, stars: stargazers_count, forks: forks_count })
    if (projects.length === 100) break
  }
  if (repos.length < 100) break
}

const file = 'src/data/github.json'
const colorFile = 'src/data/colors.json'
const colors = new Map(Object.entries(JSON.parse(await readFile(colorFile, 'utf8'))))
if (process.env.GITHUB_TOKEN && ids.length) {
  try {
    const { data, errors } = await github('https://api.github.com/graphql', {
      query: `query($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on Repository { primaryLanguage { name color } }
        }
      }`,
      variables: { ids }
    })
    if (errors?.length) console.warn('GitHub GraphQL:', errors.map(error => error.message))
    for (const repo of data?.nodes ?? []) {
      const language = repo?.primaryLanguage
      if (language?.name && language.color) colors.set(language.name, language.color)
    }
  } catch (error) {
    console.warn('Using saved language colors:', error.message)
  }
  const sorted = Object.fromEntries([...colors].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))
  await writeFile(colorFile, JSON.stringify(sorted, null, 2) + '\n')
}

for (const project of projects) project.color = colors.get(project.language) ?? null
const data = { login, name, avatar_url, bio, location, hireable, projects }
await writeFile(file, JSON.stringify(data, null, 2) + '\n')
