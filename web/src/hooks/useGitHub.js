import { useCallback, useEffect, useRef, useState } from 'react'
import { REPO } from '../data/staticData'

const base = `https://api.github.com/repos/${REPO.owner}/${REPO.name}`

async function fetchGitHub(url, signal) {
  const response = await fetch(url, { signal, headers: { Accept: 'application/vnd.github+json' } })
  if (!response.ok) throw new Error(`GitHub API returned ${response.status}`)
  return response
}

async function fetchPages(path, signal) {
  let url = `${base}/${path}`
  const items = []

  while (url) {
    const response = await fetchGitHub(url, signal)
    items.push(...await response.json())
    url = response.headers.get('link')?.match(/<([^>]+)>;\s*rel="next"/)?.[1]
  }

  return items
}

const load = {
  async stats(signal) {
    const response = await fetchGitHub(base, signal)
    const { stargazers_count: stars, forks_count: forks } = await response.json()
    return { stars, forks }
  },
  async contributors(signal) {
    const contributors = await fetchPages('contributors?per_page=100', signal)
    return contributors.filter(({ type, login }) => type !== 'Bot' && !login.includes('[bot]') && !login.includes('Copilot'))
  },
  async issues(signal) {
    const issues = await fetchPages('issues?state=open&per_page=100&sort=updated&direction=desc', signal)
    return issues.filter(issue => !issue.pull_request)
  },
}

export function useGitHub() {
  const [data, setData] = useState({ stats: null, contributors: null, issues: null })
  const [errors, setErrors] = useState({})
  const requests = useRef({})

  const retry = useCallback(async (key) => {
    requests.current[key]?.abort()
    const controller = new AbortController()
    requests.current[key] = controller
    const timeout = setTimeout(() => controller.abort('timeout'), 12000)
    setErrors(current => ({ ...current, [key]: false }))

    try {
      const result = await load[key](controller.signal)
      if (requests.current[key] === controller) setData(current => ({ ...current, [key]: result }))
    } catch {
      if (requests.current[key] === controller) setErrors(current => ({ ...current, [key]: true }))
    } finally {
      clearTimeout(timeout)
    }
  }, [])

  useEffect(() => {
    const pending = requests.current
    Object.keys(load).forEach(retry)
    return () => {
      for (const key of Object.keys(pending)) {
        const controller = pending[key]
        delete pending[key]
        controller.abort()
      }
    }
  }, [retry])

  return { ...data, errors, retry }
}
