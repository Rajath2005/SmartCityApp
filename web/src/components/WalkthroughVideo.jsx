import { useRef } from 'react'

const media = `${import.meta.env.BASE_URL}media/`

export default function WalkthroughVideo() {
  const dialog = useRef(null)
  const video = useRef(null)

  return (
    <div className="wrap walkthrough-video">
      <button type="button" className="video-trigger" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        <span className="play-icon" aria-hidden="true" />
        <span>Watch the demo</span>
      </button>
      <dialog ref={dialog} className="video-dialog" aria-labelledby="video-title"
        onClose={() => video.current.pause()}>
        <div className="video-dialog-header">
          <h2 id="video-title">Smart City App demo</h2>
          <form method="dialog"><button className="button button-outline" type="submit">Close</button></form>
        </div>
        <video ref={video} controls playsInline preload="none" poster={`${media}terminal-demo.webp`}>
          <source src={`${media}terminal-demo.mp4`} type="video/mp4" />
          <track kind="captions" src={`${media}terminal-demo.vtt`} srcLang="en" label="English" />
          <a href={`${media}terminal-demo.mp4`}>Download the demo video</a>
        </video>
        <details>
          <summary>Read the transcript</summary>
          <ol>
            <li>Start from the main menu and choose View City Stats. The starter database contains four attractions.</li>
            <li>Sign in, then choose Search places and Search by name. Typing <code>mUs</code> finds City Museum in Old Town.</li>
            <li>Choose View place details and enter place ID <code>3</code> to read the museum’s entry.</li>
            <li>Open IDs 1, 3, and 1. Recently viewed places lists Central Park first, followed by City Museum, with no duplicate entry.</li>
          </ol>
        </details>
      </dialog>
    </div>
  )
}
