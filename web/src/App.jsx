import { useEffect, useRef, useState } from 'react'
import { REPO } from './data/staticData'
import { useGitHub } from './hooks/useGitHub'
import IssueBrowser from './components/IssueBrowser'
import ProjectDetails from './components/ProjectDetails'
import CityWalkthrough from './components/CityWalkthrough'
import CityScenes from './components/CityScenes'
import TerminalFilm from './components/TerminalFilm'

const navigation = [
  ['city-scenes', 'City guide'],
  ['project', 'Architecture'],
  ['documentation', 'Docs'],
  ['issues', 'Open issues'],
]

function Wordmark() {
  return (
    <a className="wordmark" href="#top" aria-label="Smart City App home">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
      <span>Smart City App</span>
    </a>
  )
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const header = useRef(null)
  const menuButton = useRef(null)

  useEffect(() => {
    const sections = navigation.map(([id]) => document.getElementById(id)).reverse()
    let frame
    function trackSection() {
      const readingLine = header.current.offsetHeight + 110
      const current = sections.find(section => section && section.getBoundingClientRect().top <= readingLine)
      setActiveSection(current?.id ?? '')
      frame = undefined
    }
    function scheduleUpdate() {
      if (frame === undefined) frame = requestAnimationFrame(trackSection)
    }
    scheduleUpdate()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [])

  function closeOnEscape(event) {
    if (event.key === 'Escape' && menuOpen) {
      setMenuOpen(false)
      menuButton.current.focus()
    }
  }

  return (
    <header className="site-header" ref={header} onKeyDown={closeOnEscape}>
      <div className="wrap nav-inner">
        <Wordmark />
        <button className="menu-toggle" ref={menuButton} type="button" aria-expanded={menuOpen}
          aria-controls="site-nav" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? 'Close' : 'Menu'} <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
        </button>
        <nav id="site-nav" className={menuOpen ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
          {navigation.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined}
              onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <a className="repo-link" href={REPO.url}><GitHubIcon /> GitHub <span className="arrow arrow-up-right" aria-hidden="true" /></a>
      </div>
    </header>
  )
}

function GitHubIcon() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.66 0 0 .84-.27 2.75 1.03a9.58 9.58 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.39.2 2.41.1 2.66.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  )
}

function Hero() {
  return (
    <div className="wrap hero-shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-art" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow hero-kicker"><span /> An open-source city guide</p>
          <h1 id="hero-title"><span>Find places.</span><em>Learn Java.</em></h1>
          <p className="hero-description">Finding a place is harder when you remember only part of its name. Smart City App puts sample attractions in one searchable directory you can explore from a Java terminal.</p>
          <div className="hero-actions">
            <a className="button button-lime hero-cta" href="#terminal-film">Watch the terminal demo <span className="arrow arrow-down-right" aria-hidden="true" /></a>
            <a className="hero-secondary" href="#walkthrough">Try the walkthrough <span className="arrow arrow-down" aria-hidden="true" /></a>
          </div>
        </div>
        <a className="hero-directory" href="#city-scenes">
          <span className="hero-directory-icon" aria-hidden="true"><span /></span>
          <span>Browse the city directory</span>
          <span className="arrow arrow-down" aria-hidden="true" />
        </a>
      </section>
    </div>
  )
}

function RepositoryStats({ stats, contributors, issues, errors }) {
  const metrics = [
    ['Stars', stats?.stars],
    ['Forks', stats?.forks],
    ['Open issues', issues?.length],
    ['Contributors', contributors?.length],
  ]
  const metricsUnavailable = errors.stats || errors.contributors || errors.issues
  const metricsReady = stats && contributors && issues

  return (
    <div className="wrap">
      <section className="repo-bar" aria-label="Repository statistics">
        <div className="repo-summary">
          <a href={REPO.url}><GitHubIcon /> SmartCityApp <span className="arrow arrow-up-right" aria-hidden="true" /></a>
          <span className="repo-source">
            {metricsUnavailable ? 'Some counts unavailable' : metricsReady ? 'GitHub repository' : 'Loading GitHub data…'}
          </span>
        </div>
        <dl className="metrics">
          {metrics.map(([label, count]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{count == null ? <span aria-label={metricsUnavailable ? 'Unavailable' : 'Loading'}>—</span> : count.toLocaleString('en')}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}

function Community({ contributors, error }) {
  return (
    <section className="wrap section community-section" id="contributors" aria-labelledby="community-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Community</p>
          <h2 id="community-title">Meet the contributors.</h2>
        </div>
        <a className="text-link" href={`${REPO.url}/graphs/contributors`}>All contributors on GitHub <span className="arrow arrow-up-right" aria-hidden="true" /></a>
      </div>
      {error && <p role="status">Contributor details are temporarily unavailable.</p>}
      {!error && !contributors && <p role="status">Loading contributors…</p>}
      {!error && contributors?.length === 0 && <p>No contributors are listed on GitHub yet.</p>}
      {!!contributors?.length && (
        <ul className="contributors-list">
          {contributors.slice(0, 8).map(({ login, avatar_url, contributions, html_url }) => (
            <li key={login}>
              <a href={html_url}>
                {avatar_url && <img src={avatar_url} alt="" loading="lazy" width="44" height="44" />}
                <span><strong>{login}</strong><small>{contributions} {contributions === 1 ? 'commit' : 'commits'}</small></span>
                <span className="contributor-arrow arrow arrow-up-right" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function ContributionGuide() {
  return (
    <section className="contribution-section" id="contribute" aria-labelledby="guide-title">
      <div className="wrap contribution-inner">
        <div>
          <p className="eyebrow">Contributing</p>
          <h2 id="guide-title">Your first pull request.</h2>
          <a className="button button-lime" href={REPO.contribute_url}>Read the contribution guide <span className="arrow arrow-up-right" aria-hidden="true" /></a>
        </div>
        <ol className="step-list">
          <li><h3>Pick an issue</h3><p>Look for a good first issue and check that it has no assignee.</p></li>
          <li><h3>Claim it</h3><p>Comment <code>/assign</code> or <code>/take</code> on GitHub to request assignment.</p></li>
          <li><h3>Run the project</h3><p>Fork and clone the repository, then run <code>docker compose run --build --rm app</code>.</p></li>
          <li><h3>Open a pull request</h3><p>Describe your change, link the issue, and share how you tested it.</p></li>
        </ol>
      </div>
    </section>
  )
}

const learningTopics = [
  {
    title: 'Deques and session history',
    description: 'Follow how the app moves a revisited place to the front and caps the number of remembered places.',
    path: 'README.md#first-java-exercise',
  },
  {
    title: 'Comparators and sorting',
    description: 'Practice sorting places by different fields and decide how to handle ties.',
    path: 'DATA_STRUCTURES.md#11-array--comparator-sort-places-by-namecategoryrating',
  },
  {
    title: 'Graphs and shortest paths',
    description: 'Explore how a proposed route planner could model places as nodes and travel costs as edges.',
    path: 'DATA_STRUCTURES.md#33-graph--dijkstra-shortest-path-route-planner',
  },
]

function LearningPaths() {
  return (
    <section className="wrap section learning-section" aria-labelledby="learning-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Data structures and algorithms</p>
          <h2 id="learning-title">Keep learning with the code.</h2>
        </div>
        <a className="text-link" href={`${REPO.url}/blob/main/DATA_STRUCTURES.md`}>
          Read the DSA roadmap <span className="arrow arrow-up-right" aria-hidden="true" />
        </a>
      </div>
      <ul className="learning-list">
        {learningTopics.map(({ title, description, path }) => (
          <li key={title}>
            <a href={`${REPO.url}/blob/main/${path}`}>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="learning-arrow arrow arrow-up-right" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function App() {
  const { stats, contributors, issues, errors, retry } = useGitHub()

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div id="top" />
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <TerminalFilm />
        <CityScenes />
        <CityWalkthrough />
        <ProjectDetails />
        <RepositoryStats stats={stats} contributors={contributors} issues={issues} errors={errors} />
        <IssueBrowser issues={issues} error={errors.issues} onRetry={() => retry('issues')} />
        <ContributionGuide />
        <Community contributors={contributors} error={errors.contributors} />
        <LearningPaths />
      </main>
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <Wordmark />
          <p>The contributor site for SmartCityApp.</p>
          <nav aria-label="Footer navigation">
            <a href="#contributors">Community</a>
            <a href={`${REPO.url}/blob/main/LICENSE`}>MIT License <span className="arrow arrow-up-right" aria-hidden="true" /></a>
            <a href={REPO.url}>GitHub <span className="arrow arrow-up-right" aria-hidden="true" /></a>
          </nav>
        </div>
      </footer>
    </>
  )
}
