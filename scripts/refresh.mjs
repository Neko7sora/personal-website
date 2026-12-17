import { writeFile } from 'node:fs/promises'

const endpoint = 'https://api.github.com/users/Neko7sora'
async function github(path) {
  const headers = process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}
  const response = await fetch(endpoint + path, { headers, signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`GitHub ${path}: ${response.status}`)
  return response.json()
}

const { login, name, avatar_url, bio, location, hireable } = await github('')
const projects = []
for (let page = 1; projects.length < 100; page++) {
  const repos = await github(`/repos?type=owner&sort=pushed&direction=desc&per_page=100&page=${page}`)
  for (const repo of repos) {
    if (repo.private || repo.fork || repo.archived) continue
    const { name, description, language, stargazers_count, forks_count } = repo
    projects.push({ name, description, language, stars: stargazers_count, forks: forks_count })
  }
  if (repos.length < 100) break
}

const data = { login, name, avatar_url, bio, location, hireable, projects: projects.slice(0, 100) }
await writeFile('src/data/github.json', JSON.stringify(data, null, 2) + '\n')
