
import { useState, useEffect } from 'react'
import './CropRecommendation.css'

const cropDatabase = [
  { name: 'Rice', soils: ['Clay', 'Loamy'], seasons: ['Kharif'], water: 'High', score: 90, reason: 'Suitable for clay and loamy soils with adequate water.' },
  { name: 'Ragi', soils: ['Red', 'Loamy', 'Sandy'], seasons: ['Kharif', 'Rabi'], water: 'Low', score: 94, reason: 'Hardy crop with low water requirements.' },
  { name: 'Maize', soils: ['Loamy', 'Red', 'Black'], seasons: ['Kharif', 'Rabi'], water: 'Medium', score: 88, reason: 'Suitable for fertile soils and moderate irrigation.' },
  { name: 'Groundnut', soils: ['Red', 'Sandy', 'Loamy'], seasons: ['Kharif'], water: 'Medium', score: 89, reason: 'Prefers loose, well-drained soils.' },
  { name: 'Millets', soils: ['Red', 'Sandy', 'Loamy', 'Black'], seasons: ['Kharif', 'Rabi'], water: 'Low', score: 92, reason: 'Resilient crops suited to lower water availability.' },
  { name: 'Green Gram', soils: ['Red', 'Sandy', 'Loamy', 'Black'], seasons: ['Kharif', 'Rabi'], water: 'Low', score: 86, reason: 'Short-duration pulse crop with modest water needs.' },
  { name: 'Sugarcane', soils: ['Loamy', 'Clay', 'Black'], seasons: ['Kharif', 'Rabi'], water: 'High', score: 82, reason: 'Requires fertile soil and sustained water supply.' },
  { name: 'Tomato', soils: ['Loamy', 'Red', 'Black'], seasons: ['Kharif', 'Rabi'], water: 'Medium', score: 85, reason: 'Requires drainage and balanced irrigation.' },
  { name: 'Cotton', soils: ['Black', 'Loamy'], seasons: ['Kharif'], water: 'Medium', score: 90, reason: 'Black soil is particularly suitable for cotton cultivation.' },
  { name: 'Soybean', soils: ['Black', 'Loamy'], seasons: ['Kharif'], water: 'Medium', score: 88, reason: 'Well suited to many black-soil growing regions.' },
  { name: 'Wheat', soils: ['Loamy', 'Black'], seasons: ['Rabi'], water: 'Medium', score: 89, reason: 'Suitable for fertile soil and cool-season cultivation.' },
  { name: 'Chickpea', soils: ['Black', 'Red', 'Loamy'], seasons: ['Rabi'], water: 'Low', score: 91, reason: 'Pulse crop suited to relatively dry growing conditions.' },
  { name: 'Onion', soils: ['Red', 'Loamy'], seasons: ['Rabi'], water: 'Medium', score: 84, reason: 'Needs well-drained soil and moderate irrigation.' },
  { name: 'Sunflower', soils: ['Black', 'Red', 'Loamy'], seasons: ['Kharif', 'Rabi'], water: 'Medium', score: 86, reason: 'Adaptable oilseed crop for several soil types.' },
]

function CropRecommendation() {
  const [soil, setSoil] = useState('')
  const [season, setSeason] = useState('')
  const [water, setWater] = useState('')
  const [results, setResults] = useState([])
  const [submitted, setSubmitted] = useState(false)

  const [city, setCity] = useState('Shivamogga')
  const [weather, setWeather] = useState(null)
  const [weatherLoading, setWeatherLoading] = useState(false)
  const [weatherError, setWeatherError] = useState('')

  async function loadWeather(cityName = city) {
    if (!cityName.trim()) return

    setWeatherLoading(true)
    setWeatherError('')

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/weather?city=${encodeURIComponent(cityName)}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Weather could not be loaded')
      }

      setWeather(data)
      setCity(data.city)
    } catch (error) {
      setWeatherError(error.message || 'Weather service unavailable')
    } finally {
      setWeatherLoading(false)
    }
  }

  useEffect(() => {
    loadWeather('Shivamogga')
  }, [])

  function recommendCrops() {
    const matches = cropDatabase
      .filter(crop => crop.soils.includes(soil) && crop.seasons.includes(season))
      .map(crop => {
        let score = crop.score

        if (crop.water === water) score += 8
        else if (crop.water === 'Medium' && water !== 'Medium') score -= 3
        else if (crop.water === 'High' && water === 'Low') score -= 12
        else if (crop.water === 'Low' && water === 'High') score -= 2

        return {
          ...crop,
          score: Math.max(50, Math.min(99, score))
        }
      })
      .sort((a, b) => b.score - a.score)

    setResults(matches)
    setSubmitted(true)
  }

  function resetForm() {
    setSoil('')
    setSeason('')
    setWater('')
    setResults([])
    setSubmitted(false)
  }

  return (
    <div className="crop-recommendation">
      <div className="cr-header">
        <div>
          <span className="cr-eyebrow">SMART FARMING</span>
          <h2>AI Crop Recommendation</h2>
          <p>Discover crops suited to your farm conditions.</p>
        </div>
        <div className="cr-header-icon">🌱</div>
      </div>

      {/* LIVE WEATHER */}
      <div className="cr-form">
        <h3>🌤️ Live Farm Weather</h3>
        <p>Check current weather conditions and a 7-day forecast.</p>

        <div className="cr-fields">
          <label>
            City
            <input
              type="text"
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder="Enter your city"
            />
          </label>
        </div>

        <div className="cr-actions">
          <button
            className="cr-submit"
            onClick={() => loadWeather(city)}
            disabled={weatherLoading || !city.trim()}
          >
            {weatherLoading ? 'Loading weather...' : '🌤️ Check Live Weather'}
          </button>
        </div>

        {weatherError && (
          <div className="cr-empty">
            {weatherError}
          </div>
        )}

        {weather && (
          <div style={{ marginTop: '20px' }}>
            <h3>
              {weather.city}, {weather.country}
            </h3>

            <div className="cr-result-grid">
              <div className="cr-card">
                <h4>🌡️ Temperature</h4>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                  {weather.current.temperature_2m}°C
                </p>
              </div>

              <div className="cr-card">
                <h4>💧 Humidity</h4>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                  {weather.current.relative_humidity_2m}%
                </p>
              </div>

              <div className="cr-card">
                <h4>🌧️ Rainfall</h4>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                  {weather.current.precipitation} mm
                </p>
              </div>

              <div className="cr-card">
                <h4>💨 Wind</h4>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                  {weather.current.wind_speed_10m} km/h
                </p>
              </div>
            </div>

            <h3 style={{ marginTop: '24px' }}>7-Day Forecast</h3>

            <div className="cr-result-grid">
              {weather.daily.time.map((date, index) => (
                <div className="cr-card" key={date}>
                  <h4>
                    {new Date(date + 'T12:00:00').toLocaleDateString(
                      'en-IN',
                      { weekday: 'short', day: 'numeric', month: 'short' }
                    )}
                  </h4>

                  <p>
                    🌡️ {weather.daily.temperature_2m_max[index]}°C /{' '}
                    {weather.daily.temperature_2m_min[index]}°C
                  </p>

                  <p>
                    🌧️ Rain chance:{' '}
                    {weather.daily.precipitation_probability_max[index]}%
                  </p>
                </div>
              ))}
            </div>

            <p style={{ marginTop: '12px', fontSize: '12px' }}>
              Live weather data provided by Open-Meteo.
              Updated at {weather.current.time}
            </p>
          </div>
        )}
      </div>

      {/* CROP RECOMMENDATION FORM */}
      <div className="cr-form">
        <h3>Farm Conditions</h3>
        <p>Select your farmland conditions.</p>

        <div className="cr-fields">
          <label>
            Soil Type
            <select value={soil} onChange={e => setSoil(e.target.value)}>
              <option value="">Select soil type</option>
              <option value="Red">Red Soil</option>
              <option value="Black">Black Soil</option>
              <option value="Clay">Clay Soil</option>
              <option value="Sandy">Sandy Soil</option>
              <option value="Loamy">Loamy Soil</option>
            </select>
          </label>

          <label>
            Growing Season
            <select value={season} onChange={e => setSeason(e.target.value)}>
              <option value="">Select season</option>
              <option value="Kharif">Kharif</option>
              <option value="Rabi">Rabi</option>
            </select>
          </label>

          <label>
            Water Availability
            <select value={water} onChange={e => setWater(e.target.value)}>
              <option value="">Select water availability</option>
              <option value="Low">Low</option>
              <option value="Medium">Moderate</option>
              <option value="High">High</option>
            </select>
          </label>
        </div>

        <div className="cr-actions">
          <button
            className="cr-submit"
            onClick={recommendCrops}
            disabled={!soil || !season || !water}
          >
            ✨ Recommend Crops
          </button>

          <button className="cr-reset" onClick={resetForm}>
            Reset
          </button>
        </div>
      </div>

      {submitted && (
        <div className="cr-results">
          <h3>Recommended Crops</h3>
          <p className="cr-result-subtitle">
            Ranked according to your selected farm conditions.
          </p>

          {results.length > 0 ? (
            <div className="cr-result-grid">
              {results.map(crop => (
                <div className="cr-card" key={crop.name}>
                  <div className="cr-card-top">
                    <h4>{crop.name}</h4>
                    <span className="cr-score">{crop.score}% match</span>
                  </div>

                  <div className="cr-score-track">
                    <div
                      className="cr-score-fill"
                      style={{ width: `${crop.score}%` }}
                    />
                  </div>

                  <p>{crop.reason}</p>

                  <span className="cr-water">
                    💧 {crop.water} water
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="cr-empty">
              No crops found for this combination. Try another farm condition.
            </div>
          )}

          <div className="cr-disclaimer">
            Crop recommendations currently use predefined crop suitability
            rules, soil type, growing season and water availability.
            Live weather is displayed separately and is not yet included
            in the crop ranking calculation.
          </div>
        </div>
      )}
    </div>
  )
}

export default CropRecommendation
