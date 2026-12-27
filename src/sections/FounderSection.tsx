import { Play } from 'lucide-react'
import { useState } from 'react'
import './closing.css'

export function FounderSection() {
  const [playing, setPlaying] = useState(false)
  return (
    <section className="founder" id="founder">
      <div className="page founder-grid">
        <div>
          <h2>Hear it from the founder.</h2>
          <p className="lead">A short video on why Gatify is being built, and who it’s for.</p>
        </div>
        <div className="video">
          {playing ? (
            <iframe
              src="https://www.youtube-nocookie.com/embed/T1TbagLbT2k?autoplay=1"
              title="Gatify, building the future of gated communities"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button type="button" onClick={() => setPlaying(true)}>
              <img src="/scene/video-cover.webp" alt="" loading="lazy" />
              <span>
                <Play size={22} fill="currentColor" aria-hidden="true" />
                Play the video
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
