import { useState } from 'react'
import { REPO } from '../data/staticData'
import ArchitectureFlow from './ArchitectureFlow'

const commands = [
  `git clone ${REPO.url}.git`,
  'cd SmartCityApp',
  'docker compose run --build --rm app',
].join('\n')

function SetupCard() {
  const [copyMessage, setCopyMessage] = useState('')

  async function copyCommands() {
    try {
      await navigator.clipboard.writeText(commands)
      setCopyMessage('Commands copied.')
    } catch {
      setCopyMessage('Select the commands below to copy them.')
    }
  }

  return (
    <article className="project-panel setup-card" id="run-locally">
      <h3>Run the city guide locally</h3>
      <p>With Docker and Compose installed, run these commands to start Java and MySQL with the sample places.</p>
      <div className="setup-code">
        <div className="setup-code-bar">
          <span>Terminal</span>
          <button type="button" onClick={copyCommands}>Copy commands</button>
        </div>
        <pre tabIndex={0}><code>{commands}</code></pre>
      </div>
      <p role="status" className={copyMessage ? 'copy-message' : 'visually-hidden'}>{copyMessage}</p>
      <a className="text-link" href={`${REPO.url}/blob/main/README.md#getting-started`}>
        Read the full setup guide <span className="arrow arrow-up-right" aria-hidden="true" />
      </a>
    </article>
  )
}

export default function ProjectDetails() {
  return (
    <section className="project-section" id="project" aria-labelledby="project-title">
      <div className="wrap section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Architecture</p>
            <h2 id="project-title">How Smart City App works.</h2>
          </div>
          <p className="section-note">Trace a Java request, see where this website gets its data, or follow a GitHub workflow.</p>
        </div>
        <div className="project-diagram"><ArchitectureFlow /></div>
        <div className="project-layout">
          <SetupCard />
          <article className="exercise-card">
            <p className="eyebrow">First Java exercise</p>
            <h3>How does the app remember places?</h3>
            <p>Open Central Park, City Museum, then Central Park again. The history puts the park first and lists it once. Trace how the code makes that happen.</p>
            <a href={`${REPO.url}/blob/main/README.md#first-java-exercise`}>Try the Java exercise <span className="arrow arrow-up-right" aria-hidden="true" /></a>
            <a href={`${REPO.url}/blob/main/DSA_MASTER_GUIDE.md`}>Read the DSA guide <span className="arrow arrow-up-right" aria-hidden="true" /></a>
          </article>
        </div>
      </div>
    </section>
  )
}
