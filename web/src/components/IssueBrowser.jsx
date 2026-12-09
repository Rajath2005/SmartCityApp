import { useState } from 'react'
import { DIFFICULTY_LABELS, REPO } from '../data/staticData'

const pageSize = 6
const filters = DIFFICULTY_LABELS.map(({ value, label }) => ({ value, label }))
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' })

export default function IssueBrowser({ issues, error, onRetry }) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(pageSize)
  const search = query.trim().toLowerCase()
  const results = (issues ?? []).filter(({ labels, title, number }) => {
    const names = labels.map(label => label.name.toLowerCase())
    const matchesLabel = filter === 'all' || names.includes(filter) ||
      (filter === 'good first issue' && names.includes('good first contribution'))
    return matchesLabel && (!search || `${title} #${number} ${names.join(' ')}`.toLowerCase().includes(search))
  })

  function resetFilters() {
    setFilter('all')
    setQuery('')
    setLimit(pageSize)
  }

  return (
    <section className="wrap section issues-section" id="issues" aria-labelledby="issues-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Open issues</p>
          <h2 id="issues-title">Find your first issue.</h2>
        </div>
        <a className="text-link" href={REPO.issues_url}>View all on GitHub <span className="arrow arrow-up-right" aria-hidden="true" /></a>
      </div>
      <p className="section-intro">Pick a task that fits your experience, then join the conversation on GitHub.</p>
      <div className="issues-toolbar">
        <div className="filters" role="group" aria-label="Filter by issue label">
          {filters.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={filter === value}
              onClick={() => { setFilter(value); setLimit(pageSize) }}>{label}</button>
          ))}
        </div>
        <label className="issue-search">
          <span className="search-icon" aria-hidden="true" />
          <span className="visually-hidden">Search issues</span>
          <input type="search" value={query} placeholder="Search issues"
            onChange={event => { setQuery(event.target.value); setLimit(pageSize) }} />
        </label>
      </div>
      <div className="issues-results">
        {error ? (
          <div className="empty-state">
            <p role="status">GitHub issues are temporarily unavailable.</p>
            <button className="button button-outline" type="button" onClick={onRetry}>Try again</button>
          </div>
        ) : !issues ? (
          <p className="empty-state" role="status">Loading open issues…</p>
        ) : !results.length ? (
          <div className="empty-state">
            <p role="status">{issues.length ? 'No issues match these filters.' : 'There are no open issues right now.'}</p>
            {!!issues.length && <button className="button button-outline" type="button" onClick={resetFilters}>Clear filters</button>}
          </div>
        ) : (
          <>
            <p className="results-count eyebrow" role="status">Showing {Math.min(limit, results.length)} of {results.length} {results.length === 1 ? 'issue' : 'issues'}</p>
            <ul className="issue-list">
              {results.slice(0, limit).map(({ id, number, title, labels, assignees, updated_at, html_url }) => (
                <li key={id}>
                  <a className="issue-row" href={html_url}>
                    <span className="issue-number">#{number}</span>
                    <div className="issue-main">
                      <h3>{title}</h3>
                      <div className="issue-labels">
                        {labels.slice(0, 4).map(({ name }) => <span key={name} className="issue-label">{name}</span>)}
                      </div>
                    </div>
                    <span className="issue-meta">
                      <strong>{assignees.length ? 'Assigned' : 'Unassigned'}</strong>
                      <time dateTime={updated_at}>Updated {dateFormat.format(new Date(updated_at))}</time>
                    </span>
                    <span className="issue-arrow arrow arrow-up-right" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            {limit < results.length && (
              <div className="issues-more">
                <button className="button button-outline" type="button" onClick={() => setLimit(limit + pageSize)}>Show more issues <span className="arrow arrow-down" aria-hidden="true" /></button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
