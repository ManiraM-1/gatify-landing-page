import { Play } from 'lucide-react'
import { useState } from 'react'

export function FounderVideo() {
  const [playing, setPlaying] = useState(false)

  return (
    <section className="m-section" id="founder">
      <h2>Hear it from the founder.</h2>
      <p className="m-lead">A short video on why Gatify is being built, and who it’s for.</p>
      <div className="m-video">
        {playing ? (
          <iframe
            src="https://www.youtube-nocookie.com/embed/T1TbagLbT2k?autoplay=1&playsinline=1"
            title="Gatify, building the future of gated communities"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)}>
            <img src="/mobile/video-cover.webp" width={1236} height={696} loading="lazy" alt="" />
            <span className="m-button m-button--white">
              <Play size={19} fill="currentColor" aria-hidden="true" />
              Play the video
            </span>
          </button>
        )}
      </div>
    </section>
  )
}
