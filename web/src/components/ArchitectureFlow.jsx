import { useId, useState } from 'react'
import { REPO } from '../data/staticData'
import './ArchitectureFlow.css'

const java = 'src/com/smartcity'
const workflow = '.github/workflows'

const flows = [
  {
    id: 'place',
    label: 'Open a place',
    description: 'A registered user opens City Museum by ID, from the terminal prompt through the database and into their recent history.',
    steps: [
      {
        label: 'Terminal input',
        hint: 'Menu option 4',
        icon: 'terminal',
        title: 'Read the place ID',
        description: 'The user selects View place details and enters 3. The app reads the number from the terminal and rejects inputs that aren’t numbers.',
        sources: [[`${java}/main/SmartCityApp.java`, 'SmartCityApp.java']],
      },
      {
        label: 'JDBC query',
        hint: 'Bound parameter',
        icon: 'code',
        title: 'Ask MySQL for the matching row',
        description: 'DBConnection opens a JDBC connection. The CLI binds 3 to the prepared query and runs it against the places table.',
        code: 'SELECT * FROM places WHERE id = ?',
        sources: [[`${java}/db/DBConnection.java`, 'DBConnection.java'], [`${java}/main/SmartCityApp.java#L996`, 'Place lookup']],
      },
      {
        label: 'Place record',
        hint: 'MySQL result',
        icon: 'database',
        title: 'Print City Museum’s details',
        description: 'The starter database gives City Museum ID 3. The CLI displays the row’s name, category, location, description, and coordinates when it finds a match.',
        sources: [['db/schema.sql', 'db/schema.sql'], [`${java}/main/SmartCityApp.java`, 'SmartCityApp.java']],
      },
      {
        label: 'Recent history',
        hint: 'In-memory deque',
        icon: 'history',
        title: 'Move the place to the front',
        description: 'After a successful lookup, the CLI records the ID. Revisiting a place moves it to the front without duplicating it. History holds up to ten IDs and clears on logout.',
        sources: [[`${java}/structures/RecentlyViewedManager.java`, 'RecentlyViewedManager.java']],
      },
    ],
  },
  {
    id: 'portal',
    label: 'Load the portal',
    description: 'The contributor website displays public repository information while the Java city guide runs separately in a terminal.',
    steps: [
      {
        label: 'Browser',
        hint: 'React contributor portal',
        icon: 'browser',
        title: 'Load the contributor experience',
        description: 'The browser renders this website, including the guide, walkthrough, and issue browser.',
        sources: [['web/src/App.jsx', 'App.jsx']],
      },
      {
        label: 'GitHub API',
        hint: 'Public repository endpoints',
        icon: 'api',
        title: 'Request repository data',
        description: 'The site fetches repository statistics, contributors, and open issues. It follows GitHub’s pagination links when the response has more pages.',
        sources: [['web/src/hooks/useGitHub.js', 'useGitHub.js']],
      },
      {
        label: 'Issue browser',
        hint: 'Search and filter',
        icon: 'filter',
        title: 'Show contributors where to start',
        description: 'The interface filters loaded issues by label and search text. Each issue opens on GitHub, where contributors can discuss the task and request an assignment.',
        sources: [[REPO.issues_url, 'GitHub issues']],
      },
    ],
  },
  {
    id: 'automation',
    label: 'Run a GitHub workflow',
    description: 'GitHub Actions has separate workflows for self-assignment and PR feedback.',
    steps: [
      {
        label: 'GitHub event',
        hint: 'Comment or pull request',
        icon: 'api',
        title: 'GitHub dispatches the event',
        description: 'A newly created comment can trigger the assignment workflow. Pull-request events, plus comment creation or editing, can trigger the review workflow.',
        sources: [[`${workflow}/self-assign.yml`, 'self-assign.yml'], [`${workflow}/ai-code-review.yml`, 'ai-code-review.yml']],
      },
      {
        label: 'GitHub Actions',
        hint: 'Workflow runner',
        icon: 'code',
        title: 'Run the matching workflows',
        description: 'The assignment job checks whether the comment is exactly /assign or /take. The review workflow invokes PR Agent with a configured AI provider.',
        sources: [[`${workflow}/self-assign.yml`, 'self-assign.yml'], [`${workflow}/ai-code-review.yml`, 'ai-code-review.yml']],
      },
      {
        label: 'Issues and PRs',
        hint: 'Assignment or feedback',
        icon: 'filter',
        title: 'Respond on GitHub',
        description: 'The assignment workflow checks existing assignees and attempts to assign the commenter when nobody owns the issue or PR. PR Agent can post review feedback when configured.',
        sources: [[`${workflow}/self-assign.yml`, 'self-assign.yml'], [`${workflow}/ai-code-review.yml`, 'ai-code-review.yml']],
      },
    ],
  },
]

const iconPaths = {
  terminal: 'M3 5.5h18v13H3zM6.5 9l3 3-3 3M12 15h5',
  code: 'm8.5 6-5 6 5 6m7-12 5 6-5 6m-2-14-3 16',
  database: 'M4 6.5c0-2 3.6-3.5 8-3.5s8 1.5 8 3.5S16.4 10 12 10 4 8.5 4 6.5Zm0 0v11C4 19.5 7.6 21 12 21s8-1.5 8-3.5v-11M4 12c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5',
  history: 'M3 12a9 9 0 1 1 2.6 6.4M3 5v7h7m2-5v5l3 2',
  browser: 'M3 4.5h18v15H3zM3 8.5h18M6 6.5h.1m2.4 0h.1',
  api: 'M10 14l4-4m-7 6-1 1a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m4 8a3.5 3.5 0 0 0 5 0l4-4a3.5 3.5 0 0 0-5-5l-1 1',
  filter: 'M4 6h16M7 12h10m-7 6h4',
}

function FlowIcon({ icon }) {
  return (
    <svg className="architecture-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={iconPaths[icon]} stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function ArchitectureFlow() {
  const panelId = useId()
  const headingId = useId()
  const [flowId, setFlowId] = useState(flows[0].id)
  const [stepIndex, setStepIndex] = useState(0)
  const flow = flows.find(({ id }) => id === flowId)
  const step = flow.steps[stepIndex]

  function selectFlow(id) {
    setFlowId(id)
    setStepIndex(0)
  }

  return (
    <section className="architecture-flow" aria-labelledby={headingId}>
      <div className="architecture-head">
        <div>
          <h3 id={headingId}>Trace a request</h3>
        </div>
        <div className="architecture-switch" role="group" aria-label="Architecture flows">
          {flows.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={flowId === id} aria-controls={panelId}
              onClick={() => selectFlow(id)}>{label}</button>
          ))}
        </div>
      </div>

      <div id={panelId} className="architecture-panel">
        <p className="architecture-description" aria-live="polite">{flow.description}</p>
        <ol className="architecture-steps" key={flowId} aria-label={`${flow.label} steps`}>
          {flow.steps.map(({ label, hint, icon }, index) => (
            <li className="architecture-step" key={label}>
              <button type="button" aria-pressed={stepIndex === index} aria-controls={`${panelId}-detail`}
                onClick={() => setStepIndex(index)}>
                <FlowIcon icon={icon} />
                <span>
                  <span className="architecture-step-label">{label}</span>
                  <span className="architecture-step-hint">{hint}</span>
                </span>
              </button>
              {index < flow.steps.length - 1 &&
                <span className="architecture-connector" data-selected={stepIndex === index} aria-hidden="true" />}
            </li>
          ))}
        </ol>

        <div id={`${panelId}-detail`} className="architecture-detail" aria-live="polite">
          <div className="architecture-detail-content" key={`${flowId}-${stepIndex}`}>
            <div>
              <p className="architecture-detail-title">{step.title}</p>
              <p>{step.description}</p>
              {step.code && <code>{step.code}</code>}
            </div>
            <ul aria-label="Source code">
              {step.sources.map(([path, label]) => (
                <li key={path}><a href={path.startsWith('https://') ? path : `${REPO.url}/blob/main/${path}`}>
                  {label} <span className="arrow arrow-up-right" aria-hidden="true" />
                </a></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
