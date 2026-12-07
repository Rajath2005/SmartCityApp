import { useState } from 'react'
import WalkthroughVideo from './WalkthroughVideo'
import './CityWalkthrough.css'

const steps = [
  {
    id: 'stats',
    label: 'View city stats',
    summary: 'Start without an account.',
    menu: 'Smart City Guide Menu',
    commands: ['0   View City Stats'],
    result: 'Smart City Live Stats',
    rows: [
      ['Total attractions', '4'],
      ['Registered users', '1'],
      ['Categories', 'Hotel, Museum, Park, Restaurant'],
    ],
    explanation: 'The fresh database starts with four attractions and one sample administrator. Anyone can check these counts before signing in.',
  },
  {
    id: 'search',
    label: 'Search by name',
    summary: 'Find an attraction using part of its name.',
    menu: 'User Menu',
    commands: ['3   Search places', '3   Search by name', 'Enter place name to search: mUs'],
    result: 'Search results for “mUs”',
    rows: [
      ['Place ID', '3'],
      ['Name', 'City Museum'],
      ['Category', 'Museum'],
      ['Location', 'Old Town'],
    ],
    explanation: 'After signing in, search by name, category, or location. A case-insensitive partial match finds City Museum from “mUs”.',
  },
  {
    id: 'place',
    label: 'Open place details',
    summary: 'Use the place ID from the search results.',
    menu: 'User Menu',
    commands: ['4   View place details (by ID)', 'Enter place ID to view details: 3'],
    result: 'Place details',
    rows: [
      ['Name', 'City Museum'],
      ['Location', 'Old Town'],
      ['Description', 'Exhibits on the history and culture of the city.'],
      ['Coordinates', '12.965, 77.587'],
    ],
    explanation: 'Choose Back in the search menu first. Opening an attraction by ID shows its details and adds it to your session history.',
  },
  {
    id: 'history',
    label: 'Review recent places',
    summary: 'Find the attractions you opened this session.',
    menu: 'User Menu',
    commands: ['Open place details in this order: 1 → 3 → 1', '5   View recently viewed places'],
    result: 'Recently viewed places',
    rows: [
      ['Place ID 1', 'Central Park'],
      ['Place ID 3', 'City Museum'],
    ],
    explanation: 'Opening Central Park a second time moves it to the top. Each place appears once, and logging out clears the list.',
  },
]

export default function CityWalkthrough() {
  const [activeId, setActiveId] = useState(steps[0].id)
  const step = steps.find(({ id }) => id === activeId)

  return (
    <section className="wrap section city-walkthrough" id="walkthrough" aria-labelledby="walkthrough-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Interactive walkthrough</p>
          <h2 id="walkthrough-title">Try the city guide.</h2>
        </div>
        <div className="walkthrough-actions">
          <a className="text-link" href="#run-locally">
            Run it locally <span className="arrow arrow-down" aria-hidden="true" />
          </a>
          <WalkthroughVideo />
        </div>
      </div>
      <p className="section-intro">Visitors can see city statistics. Signed-in users can search and revisit attractions. Administrators maintain the directory.</p>
      <div className="walkthrough-layout">
        <ol className="walkthrough-steps" aria-label="Walkthrough steps">
          {steps.map(({ id, label, summary }, index) => (
            <li key={id}>
              <button type="button" aria-pressed={id === activeId} aria-controls="walkthrough-terminal"
                aria-labelledby={`walkthrough-step-${id}`} onClick={() => setActiveId(id)}>
                <span className="walkthrough-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span>
                  <strong id={`walkthrough-step-${id}`}>{label}</strong>
                  <span className="walkthrough-summary">{summary}</span>
                </span>
                <span className="walkthrough-step-arrow" aria-hidden="true">→</span>
              </button>
            </li>
          ))}
        </ol>

        <figure className="walkthrough-terminal" id="walkthrough-terminal" aria-labelledby="walkthrough-caption">
          <figcaption className="walkthrough-terminal-bar" id="walkthrough-caption">
            <span className="walkthrough-terminal-mark" aria-hidden="true">›_</span>
            <span>Java terminal</span>
            <span className="walkthrough-sample">Sample session</span>
          </figcaption>
          <div className="walkthrough-screen" key={step.id}>
            <p className="walkthrough-menu">{step.menu}</p>
            <ul className="walkthrough-commands" aria-label="Menu selections and input">
              {step.commands.map(command => <li key={command}>{command}</li>)}
            </ul>
            <div className="walkthrough-result">
              <h3>{step.result}</h3>
              <dl>
                {step.rows.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            </div>
          </div>
          <p className="walkthrough-explanation" aria-live="polite" aria-atomic="true">{step.explanation}</p>
        </figure>
      </div>
    </section>
  )
}
