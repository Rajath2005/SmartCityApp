import { useState } from 'react'
import { REPO } from '../data/staticData'
import museumImage from '../assets/city-museum.webp'
import parkImage from '../assets/central-park.webp'
import restaurantImage from '../assets/city-third.webp'
import './CityScenes.css'

const places = [
  {
    id: 3,
    name: 'City Museum',
    category: 'Museum',
    location: 'Old Town',
    description: 'Exhibits on the history and culture of the city.',
    image: museumImage,
    alt: 'Illustration of a historic city museum',
    icon: 'M3 10h18L12 4 3 10Zm0 10h18M6 11v6m6-6v6m6-6v6',
  },
  {
    id: 1,
    name: 'Central Park',
    category: 'Park',
    location: 'City Centre',
    description: 'Large green park with a lake and walking trails.',
    image: parkImage,
    alt: 'Illustration of a lakeside park with leafy walking trails',
    icon: 'M12 21v-5M5 16h14l-3.7-5H18l-6-8-6 8h2.7L5 16Z',
  },
  {
    id: 4,
    name: 'Spice Garden',
    category: 'Restaurant',
    location: 'Market Road',
    description: 'Popular spot for local cuisine.',
    image: restaurantImage,
    alt: 'Illustration of a neighborhood restaurant on Market Road',
    icon: 'M6 3v7m3-7v7m3-7v7m-6 0c0 2 1.3 3 3 3s3-1 3-3M9 13v8m9 0V3c-2 2-3 5-3 9h3',
  },
]

export default function CityScenes() {
  const [activePlace, setActivePlace] = useState(places[0])

  return (
    <section className="wrap section city-scenes" id="city-scenes" aria-labelledby="city-scenes-title">
      <div className="section-heading city-scenes-heading">
        <div>
          <p className="eyebrow">Sample directory</p>
          <h2 id="city-scenes-title">A city to explore.</h2>
        </div>
        <p className="section-note">Pick a place to see what the Java app stores about it. These records come from the sample database.</p>
      </div>

      <div className="city-scenes-layout">
        <div className="city-scenes-index" role="group" aria-label="Sample places">
          {places.map(place => (
            <button
              key={place.id}
              type="button"
              className="city-scenes-choice"
              aria-controls="city-scenes-place"
              aria-pressed={activePlace.id === place.id}
              onClick={() => setActivePlace(place)}
            >
              <span className="city-scenes-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d={place.icon} stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="city-scenes-choice-text">
                <strong>{place.name}</strong>
                <span>{place.location}</span>
              </span>
              <span className="arrow city-scenes-choice-arrow" aria-hidden="true" />
            </button>
          ))}
          <a className="text-link city-scenes-source" href={`${REPO.url}/blob/main/db/schema.sql`}>
            View sample data <span className="arrow arrow-up-right" aria-hidden="true" />
          </a>
        </div>

        <figure className="city-scenes-frame" id="city-scenes-place">
          <img key={activePlace.id} src={activePlace.image} alt={activePlace.alt} decoding="async" />
          <span className="city-scenes-image-note">Illustrative image</span>
          <figcaption className="city-scenes-caption" aria-live="polite" aria-atomic="true">
            <div key={activePlace.id} className="city-scenes-place-copy">
              <p className="city-scenes-place-meta">
                <span>{activePlace.category}</span> <span aria-hidden="true">/</span> {activePlace.location}
              </p>
              <h3>{activePlace.name}</h3>
              <p className="city-scenes-description">{activePlace.description}</p>
            </div>
            <span className="city-scenes-place-id">Place ID <strong>{activePlace.id}</strong></span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
