import { useRef, useState } from 'react'
import './TerminalFilm.css'

const media = `${import.meta.env.BASE_URL}media/terminal-brag`

export default function TerminalFilm() {
  const player = useRef(null)
  const [hasPlayed, setHasPlayed] = useState(false)
  const [playbackError, setPlaybackError] = useState(false)

  async function play() {
    try {
      await player.current.play()
      player.current.focus()
    } catch {
      setPlaybackError(true)
    }
  }

  return (
    <section className="terminal-film-section" id="terminal-film" aria-labelledby="terminal-film-title">
      <div className="wrap terminal-film">
        <div className="terminal-film-copy">
          <p className="eyebrow">Real Java terminal session</p>
          <h2 id="terminal-film-title">See the city guide in action.</h2>
          <p>Watch the app start, read the sample database, and find City Museum from <code>mUs</code>. Then see how revisiting a place changes the session history.</p>
          <a className="text-link" href="#walkthrough">Try those steps yourself <span className="arrow arrow-down" aria-hidden="true" /></a>
        </div>
        <div className="terminal-film-media">
          <div className="terminal-film-player">
            <video ref={player} controls playsInline preload="none" poster={`${media}.webp`}
              aria-label="Smart City App running in the terminal"
              onPlay={() => { setHasPlayed(true); setPlaybackError(false) }}
              onEnded={() => setHasPlayed(false)} onError={() => setPlaybackError(true)}>
              <source src={`${media}.mp4`} type="video/mp4" />
              <track kind="captions" src={`${media}.vtt`} srcLang="en" label="English" />
              <a href={`${media}.mp4`}>Download the terminal demo</a>
            </video>
            {!hasPlayed && (
              <button className="terminal-film-play" type="button" onClick={play}>
                <span className="terminal-film-play-icon" aria-hidden="true" />
                Play terminal demo <span className="terminal-film-time">0:22</span>
              </button>
            )}
          </div>
          {playbackError && <p className="terminal-film-error" role="status">Playback failed. <a href={`${media}.mp4`} download>Download the MP4</a>.</p>}
          <details className="terminal-film-transcript">
            <summary>Read the transcript and music credit</summary>
            <ol>
              <li>Launch the packaged app with <code>java -jar target/app.jar</code> against a running MySQL database.</li>
              <li>Choose <strong>0 · View City Stats</strong>. The fresh sample database has four attractions and one starter user.</li>
              <li>After signing in, choose <strong>3 · Search places</strong> and <strong>3 · Search by name</strong>. Enter <code>mUs</code> to find City Museum, place ID 3, in Old Town.</li>
              <li>Open places 1, 3, and 1 again, then choose <strong>5 · View recently viewed places</strong>. Central Park appears first, followed by City Museum.</li>
            </ol>
            <p>Music: <cite>Happy Beats / Business Moves Vol. 11</cite> by <a href="https://ende.app/en">Sascha Ende</a>, excerpt with fade, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
          </details>
        </div>
      </div>
    </section>
  )
}
