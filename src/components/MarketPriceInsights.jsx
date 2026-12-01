import { useState } from 'react'
import {
  marketInsightDays7,
  marketInsightDays14,
  marketPriceInsightsDemo,
} from '../data/marketPriceInsightsDemo.js'
import './MarketPriceInsights.css'

const formatPrice = (price) => `₹${Math.round(price).toLocaleString('en-IN')}`

const categories = ['All', 'Vegetables', 'Cereals', 'Millets', 'Plantation', 'Spices']

function CountrysideBannerIllustration() {
  return (
    <svg
      className="mpi-banner-svg"
      viewBox="0 0 380 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Warm countryside sunrise over green fields with a farmer carrying a harvest basket"
    >
      <defs>
        <linearGradient id="mpiSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdf3dc" />
          <stop offset="100%" stopColor="#f7e2b9" />
        </linearGradient>
        <linearGradient id="mpiHillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9ec096" />
          <stop offset="100%" stopColor="#77a274" />
        </linearGradient>
        <linearGradient id="mpiHillFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5e8d5e" />
          <stop offset="100%" stopColor="#356642" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="380" height="210" rx="20" fill="url(#mpiSky)" />

      {/* Warm Sun */}
      <circle cx="295" cy="58" r="34" fill="#f6c462" opacity="0.35" />
      <circle cx="295" cy="58" r="22" fill="#f3b144" />

      {/* Soft drifting clouds */}
      <g className="mpi-cloud-drift" opacity="0.85">
        <path
          d="M52 52C52 45.5 57.5 40.5 64 41C67.5 34.5 76 32.5 82 36.5C86.5 34.5 93 37.5 94 42.5C99.5 43 103 47.5 103 52.5C103 57.5 99 61 93.5 61H59.5C55 61 52 57 52 52Z"
          fill="#fffaf0"
        />
        <path
          d="M168 38C168 33.5 172 30 176.5 30.5C179 26 185 24.5 189.5 27.5C193 26 197.5 28 198.5 31.5C202 32 204.5 35 204.5 38.5C204.5 42 201.5 44.5 198 44.5H173.5C170 44.5 168 41.5 168 38Z"
          fill="#fffaf0"
        />
      </g>

      {/* Distant hills */}
      <path
        d="M0 132C55 96 125 98 188 124C246 148 310 102 380 118V210H0V132Z"
        fill="url(#mpiHillBack)"
      />

      {/* Cozy village mandi tent & hut */}
      <g transform="translate(242, 92)">
        <rect x="10" y="20" width="44" height="28" rx="3" fill="#f6ead4" stroke="#8a6540" strokeWidth="1.8" />
        <path d="M4 22L32 4L60 22H4Z" fill="#c96b3b" stroke="#8a4424" strokeWidth="1.6" />
        <rect x="24" y="30" width="14" height="18" rx="2" fill="#8b5a34" />
        {/* Mandi awning stripes */}
        <path d="M58 26H96L100 35H58V26Z" fill="#d99a3e" />
        <rect x="62" y="35" width="32" height="13" fill="#fbf4e4" />
        <line x1="62" y1="35" x2="62" y2="50" stroke="#7d5331" strokeWidth="2" />
        <line x1="94" y1="35" x2="94" y2="50" stroke="#7d5331" strokeWidth="2" />
      </g>

      {/* Foreground rolling field */}
      <path
        d="M0 154C75 130 165 136 245 154C302 167 344 150 380 144V210H0V154Z"
        fill="url(#mpiHillFront)"
      />

      {/* Crop rows */}
      <path d="M18 190C68 176 115 178 164 192" stroke="#8fc083" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
      <path d="M26 202C84 188 134 190 190 204" stroke="#8fc083" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />

      {/* Friendly Farmer with Harvest Basket */}
      <g transform="translate(64, 92)">
        {/* Turban / Hat */}
        <ellipse cx="26" cy="18" rx="14" ry="7" fill="#f6e7c8" stroke="#9e7438" strokeWidth="1.5" />
        <path d="M16 18C16 11 36 11 36 18" fill="#ebd2a0" />
        {/* Face */}
        <circle cx="26" cy="26" r="8.5" fill="#d59467" />
        <circle cx="23.5" cy="25" r="1.1" fill="#2c241d" />
        <circle cx="28.5" cy="25" r="1.1" fill="#2c241d" />
        <path d="M23.5 29C25 30.8 27.5 30.8 29 29" stroke="#5b3421" strokeWidth="1.3" strokeLinecap="round" />
        {/* Kurta / Shirt */}
        <path d="M14 36C14 33 38 33 38 36L41 64H11L14 36Z" fill="#fbf8ef" stroke="#b9ad97" strokeWidth="1.4" />
        {/* Scarf */}
        <path d="M18 35C22 42 30 42 34 35" stroke="#42754a" strokeWidth="4" strokeLinecap="round" />
        {/* Dhoti / Pants */}
        <rect x="14" y="64" width="10" height="22" rx="3" fill="#70543b" />
        <rect x="28" y="64" width="10" height="22" rx="3" fill="#70543b" />
        {/* Woven Basket of Tomatoes & Grains */}
        <path d="M36 44H62L57 62H41L36 44Z" fill="#c98f49" stroke="#7d5324" strokeWidth="1.5" />
        <circle cx="44" cy="42" r="4.5" fill="#d8523a" />
        <circle cx="51" cy="41" r="4.8" fill="#e46646" />
        <circle cx="56" cy="43" r="4.2" fill="#d8523a" />
        <path d="M39 50H59M40 56H58" stroke="#8c5f2b" strokeWidth="1.2" />
      </g>

      {/* Swaying paddy stalks on left */}
      <g className="mpi-stalk-sway" transform="translate(22, 134)">
        <path d="M6 48C6 28 3 16 1 6" stroke="#d4aa46" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="2" cy="8" rx="3" ry="5" transform="rotate(-18 2 8)" fill="#e7be55" />
        <path d="M14 50C15 30 16 18 19 8" stroke="#d4aa46" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="19" cy="9" rx="3" ry="5" transform="rotate(14 19 9)" fill="#e7be55" />
      </g>
    </svg>
  )
}

function CropIllustration({ cropId }) {
  switch (cropId) {
    case 'tomato':
      return (
        <svg viewBox="0 0 48 48" className="mpi-crop-svg" aria-hidden="true">
          <circle cx="24" cy="27" r="14" fill="#df5338" />
          <circle cx="19" cy="22" r="4" fill="#f07e64" opacity="0.65" />
          <path d="M24 14C21 10 16 11 15 14C19 14 21 15 24 17C27 15 29 14 33 14C32 11 27 10 24 14Z" fill="#3b7c47" />
          <path d="M24 9V15" stroke="#2c6336" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
    case 'paddy':
      return (
        <svg viewBox="0 0 48 48" className="mpi-crop-svg" aria-hidden="true">
          <path d="M16 39C16 27 18 17 22 9" stroke="#9e7a28" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M28 39C29 27 31 18 35 11" stroke="#9e7a28" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <ellipse cx="21" cy="12" rx="3" ry="5.5" transform="rotate(-18 21 12)" fill="#dfb347" />
          <ellipse cx="17" cy="19" rx="3" ry="5.5" transform="rotate(-24 17 19)" fill="#e7c360" />
          <ellipse cx="24" cy="21" rx="3" ry="5" transform="rotate(16 24 21)" fill="#d6a73d" />
          <ellipse cx="34" cy="14" rx="3" ry="5.5" transform="rotate(14 34 14)" fill="#dfb347" />
          <ellipse cx="30" cy="22" rx="3" ry="5" transform="rotate(-16 30 22)" fill="#e7c360" />
        </svg>
      )
    case 'areca-nut':
      return (
        <svg viewBox="0 0 48 48" className="mpi-crop-svg" aria-hidden="true">
          <ellipse cx="19" cy="27" rx="8" ry="11" transform="rotate(-12 19 27)" fill="#9b542c" />
          <ellipse cx="30" cy="25" rx="8" ry="11" transform="rotate(14 30 25)" fill="#b36537" />
          <path d="M20 16C22 11 26 11 29 14" stroke="#487c45" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <ellipse cx="18" cy="24" rx="2.5" ry="4.5" fill="#cb7c4d" opacity="0.5" />
        </svg>
      )
    case 'ragi':
      return (
        <svg viewBox="0 0 48 48" className="mpi-crop-svg" aria-hidden="true">
          <path d="M24 40V20" stroke="#7d6442" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 22C18 18 14 14 15 10" stroke="#855a3b" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M24 22C23 15 24 10 27 8" stroke="#6e472d" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M24 22C30 18 35 15 35 11" stroke="#855a3b" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="15" cy="11" r="2.3" fill="#5e3b24" />
          <circle cx="27" cy="9" r="2.3" fill="#5e3b24" />
          <circle cx="35" cy="12" r="2.3" fill="#5e3b24" />
        </svg>
      )
    case 'onion':
      return (
        <svg viewBox="0 0 48 48" className="mpi-crop-svg" aria-hidden="true">
          <path d="M24 12C24 12 36 20 36 29C36 35.5 30.6 40 24 40C17.4 40 12 35.5 12 29C12 20 24 12 24 12Z" fill="#a84369" />
          <path d="M24 14C24 14 30 22 30 30C30 35 27 39 24 39" stroke="#cf7596" strokeWidth="1.8" fill="none" opacity="0.65" />
          <path d="M24 7V13M21 8L24 13M27 8L24 13" stroke="#5b8e53" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'wheat':
      return (
        <svg viewBox="0 0 48 48" className="mpi-crop-svg" aria-hidden="true">
          <path d="M24 41V11" stroke="#b07b26" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="19" cy="16" rx="3" ry="5" transform="rotate(-35 19 16)" fill="#dca33a" />
          <ellipse cx="29" cy="16" rx="3" ry="5" transform="rotate(35 29 16)" fill="#dca33a" />
          <ellipse cx="19" cy="24" rx="3" ry="5" transform="rotate(-35 19 24)" fill="#e7b652" />
          <ellipse cx="29" cy="24" rx="3" ry="5" transform="rotate(35 29 24)" fill="#e7b652" />
          <ellipse cx="24" cy="11" rx="2.8" ry="4.8" fill="#e7b652" />
        </svg>
      )
    case 'turmeric':
      return (
        <svg viewBox="0 0 48 48" className="mpi-crop-svg" aria-hidden="true">
          <path d="M12 29C14 23 22 22 29 24C34 25 38 23 39 27C40 31 34 34 27 33C20 32 14 34 12 29Z" fill="#d98b1c" />
          <path d="M21 24C21 19 24 16 27 17C29 18 28 22 26 24" fill="#e59e2e" />
          <path d="M17 28H23M28 28H34" stroke="#a6620e" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 48 48" className="mpi-crop-svg" aria-hidden="true">
          <ellipse cx="24" cy="24" rx="8" ry="14" fill="#eab83b" />
          <path d="M17 28C15 35 19 40 24 41C29 40 33 35 31 28C28 33 20 33 17 28Z" fill="#518a4c" />
          <circle cx="22" cy="19" r="1.4" fill="#c78a1b" />
          <circle cx="26" cy="19" r="1.4" fill="#c78a1b" />
          <circle cx="22" cy="24" r="1.4" fill="#c78a1b" />
          <circle cx="26" cy="24" r="1.4" fill="#c78a1b" />
        </svg>
      )
  }
}

export default function MarketPriceInsights({ onOpenAdvisor }) {
  const [selectedCropId, setSelectedCropId] = useState('tomato')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [timeframe, setTimeframe] = useState('7d')
  const [marketSort, setMarketSort] = useState('price')
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const filteredCrops =
    selectedCategory === 'All'
      ? marketPriceInsightsDemo
      : marketPriceInsightsDemo.filter((crop) => crop.category === selectedCategory)

  const activeCrop =
    marketPriceInsightsDemo.find((crop) => crop.id === selectedCropId) ??
    marketPriceInsightsDemo[0]

  const trendValues =
    timeframe === '7d' ? activeCrop.trend14d.slice(7) : activeCrop.trend14d
  const trendDays =
    timeframe === '7d' ? marketInsightDays7 : marketInsightDays14
  const trendArrivals =
    timeframe === '7d'
      ? activeCrop.arrivals14d.slice(7)
      : activeCrop.arrivals14d

  const firstPrice = trendValues[0]
  const latestPrice = trendValues[trendValues.length - 1]
  const pctChange = ((latestPrice - firstPrice) / firstPrice) * 100
  const isRising = pctChange >= 0

  const avgPrice =
    trendValues.reduce((sum, val) => sum + val, 0) / trendValues.length

  const sortedByPrice = [...activeCrop.markets].sort((a, b) => b.price - a.price)
  const highestMarket = sortedByPrice[0]

  const sortedByNet = [...activeCrop.markets].sort(
    (a, b) =>
      b.price - b.estTransportPerQtl - (a.price - a.estTransportPerQtl),
  )
  const bestNetMarket = sortedByNet[0]

  const displayedMarkets = [...activeCrop.markets].sort((a, b) => {
    if (marketSort === 'distance') return a.distanceKm - b.distanceKm
    if (marketSort === 'net') {
      return (
        b.price - b.estTransportPerQtl - (a.price - a.estTransportPerQtl)
      )
    }
    return b.price - a.price
  })

  const maxMarketPrice = Math.max(...activeCrop.markets.map((m) => m.price))

  // Interactive SVG Chart geometry
  const svgW = 640
  const svgH = 220
  const padL = 56
  const padR = 24
  const padT = 24
  const padB = 34
  const plotW = svgW - padL - padR
  const plotH = svgH - padT - padB

  const minTrend = Math.min(...trendValues)
  const maxTrend = Math.max(...trendValues)
  const range = Math.max(maxTrend - minTrend, 1)
  const yMin = minTrend - range * 0.16
  const yMax = maxTrend + range * 0.16

  const points = trendValues.map((price, idx) => {
    const x =
      padL +
      (trendValues.length === 1
        ? plotW / 2
        : (idx / (trendValues.length - 1)) * plotW)
    const y = padT + plotH - ((price - yMin) / (yMax - yMin)) * plotH
    return { x, y, price, day: trendDays[idx], arrival: trendArrivals[idx], idx }
  })

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ')

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`

  const avgY = padT + plotH - ((avgPrice - yMin) / (yMax - yMin)) * plotH

  const spotlightIdx =
    hoveredIndex !== null && hoveredIndex < points.length
      ? hoveredIndex
      : points.length - 1
  const spotlightPoint = points[spotlightIdx]
  const prevSpotlightPrice =
    spotlightIdx > 0 ? points[spotlightIdx - 1].price : spotlightPoint.price
  const dayDelta = spotlightPoint.price - prevSpotlightPrice

  return (
    <section className="market-insights">
      {/* Countryside Storytelling Hero Banner */}
      <div className="mpi-hero-banner">
        <div className="mpi-hero-copy">
          <div className="mpi-badge-row">
            <span className="mpi-story-kicker">MORNING MANDI PULSE</span>
            <span className="market-demo-tag">
              ILLUSTRATIVE DEMO DATA · NOT LIVE RATES
            </span>
          </div>

          <h2>Smart Market Price Insights</h2>
          <p className="mpi-hero-subtitle">
            Every morning at the mandi tells a story. Compare nearby markets,
            spot rising or falling crop prices, and choose when and where your
            harvest earns the most.
          </p>

          <div className="mpi-guide-steps" aria-label="How to use market insights">
            <span>
              <strong>1.</strong> Pick your crop
            </span>
            <span>
              <strong>2.</strong> Check the price arrow
            </span>
            <span>
              <strong>3.</strong> Compare nearby mandis
            </span>
          </div>
        </div>

        <div className="mpi-hero-art">
          <CountrysideBannerIllustration />
        </div>
      </div>

      {/* Category Filter + Tactile Visual Crop Selector */}
      <div className="mpi-selector-block">
        <div className="mpi-selector-top">
          <div>
            <h3>Choose a crop to inspect</h3>
            <p>Tap any crop card to see its price story and nearby mandi rates</p>
          </div>

          <div className="mpi-category-pills" role="tablist" aria-label="Crop categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`mpi-cat-pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mpi-crop-grid">
          {filteredCrops.map((crop) => {
            const cTrend = crop.trend14d.slice(7)
            const cFirst = cTrend[0]
            const cLast = cTrend[cTrend.length - 1]
            const cPct = ((cLast - cFirst) / cFirst) * 100
            const cUp = cPct >= 0
            const isSelected = crop.id === activeCrop.id

            return (
              <button
                key={crop.id}
                type="button"
                className={`mpi-crop-card ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedCropId(crop.id)
                  setHoveredIndex(null)
                }}
                style={{ '--crop-soft': crop.softBg, '--crop-accent': crop.accent }}
              >
                <div className="mpi-crop-icon-wrap">
                  <CropIllustration cropId={crop.id} />
                </div>
                <div className="mpi-crop-meta">
                  <strong>{crop.name}</strong>
                  <span>{crop.localName}</span>
                </div>
                <div className="mpi-crop-price-col">
                  <b>{formatPrice(cLast)}</b>
                  <small className={cUp ? 'market-up' : 'market-down'}>
                    {cUp ? '↑' : '↓'} {Math.abs(cPct).toFixed(1)}%
                  </small>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 4 Farmer-Friendly Summary Cards */}
      <div className="market-summary">
        <div className="market-summary-card">
          <span>Latest Sample Price</span>
          <h3>{formatPrice(latestPrice)}</h3>
          <small>
            {activeCrop.name} · {activeCrop.unit}
          </small>
        </div>

        <div className="market-summary-card">
          <span>{timeframe === '7d' ? '7-Day' : '14-Day'} Price Movement</span>
          <h3 className={isRising ? 'market-up' : 'market-down'}>
            {isRising ? '↑ +' : '↓ '}
            {Math.abs(pctChange).toFixed(1)}%
          </h3>
          <small>
            {isRising
              ? 'Prices rising compared to start'
              : 'Prices softer than start'}
          </small>
        </div>

        <div className="market-summary-card">
          <span>Top Sample Mandi</span>
          <h3>{formatPrice(highestMarket.price)}</h3>
          <small>
            {highestMarket.name} ({highestMarket.distanceKm} km)
          </small>
        </div>

        <div className="market-summary-card mpi-net-card">
          <span>Best Est. Net Return</span>
          <h3>
            {formatPrice(
              bestNetMarket.price - bestNetMarket.estTransportPerQtl,
            )}
          </h3>
          <small>
            {bestNetMarket.name} (after ~{formatPrice(bestNetMarket.estTransportPerQtl)} transport)
          </small>
        </div>
      </div>

      {/* Main Split: Interactive Trend Chart + Plain-Language Decision Card */}
      <div className="mpi-main-grid">
        {/* Interactive SVG Price Trend Chart */}
        <div className="market-chart-card">
          <div className="mpi-chart-header">
            <div>
              <h3>
                {activeCrop.name} Price Trend (
                {timeframe === '7d' ? 'Last 7 Days' : 'Last 14 Days'})
              </h3>
              <p>Hover or tap any day on the chart to inspect arrivals & price</p>
            </div>

            <div className="mpi-timeframe-toggle" role="group" aria-label="Chart timeframe">
              <button
                type="button"
                className={timeframe === '7d' ? 'active' : ''}
                onClick={() => {
                  setTimeframe('7d')
                  setHoveredIndex(null)
                }}
              >
                7 Days
              </button>
              <button
                type="button"
                className={timeframe === '14d' ? 'active' : ''}
                onClick={() => {
                  setTimeframe('14d')
                  setHoveredIndex(null)
                }}
              >
                14 Days
              </button>
            </div>
          </div>

          {/* Spotlight Strip for Hovered / Latest Day */}
          <div className="mpi-day-spotlight">
            <div>
              <span className="mpi-spotlight-label">Selected Day</span>
              <strong>{spotlightPoint.day}</strong>
            </div>
            <div>
              <span className="mpi-spotlight-label">Sample Price</span>
              <strong>
                {formatPrice(spotlightPoint.price)} <small>/ qtl</small>
              </strong>
            </div>
            <div>
              <span className="mpi-spotlight-label">Day Change</span>
              <strong className={dayDelta >= 0 ? 'market-up' : 'market-down'}>
                {dayDelta >= 0 ? `+${formatPrice(dayDelta)}` : `-${formatPrice(Math.abs(dayDelta))}`}
              </strong>
            </div>
            <div>
              <span className="mpi-spotlight-label">Mandi Arrivals</span>
              <strong>{spotlightPoint.arrival}</strong>
            </div>
          </div>

          <div className="mpi-svg-wrap">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="mpi-trend-svg"
              role="img"
              aria-label={`${activeCrop.name} ${timeframe} sample price trend chart`}
            >
              <defs>
                <linearGradient id="mpiAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={isRising ? '#3f8656' : '#c65a47'}
                    stopOpacity="0.28"
                  />
                  <stop
                    offset="100%"
                    stopColor={isRising ? '#3f8656' : '#c65a47'}
                    stopOpacity="0.02"
                  />
                </linearGradient>
              </defs>

              {/* Average reference dashed line */}
              <line
                x1={padL}
                y1={avgY}
                x2={svgW - padR}
                y2={avgY}
                stroke="#b59d6e"
                strokeWidth="1.4"
                strokeDasharray="5 5"
              />
              <text
                x={padL + 6}
                y={avgY - 6}
                className="mpi-svg-avg-label"
              >
                Avg {formatPrice(avgPrice)}
              </text>

              {/* Horizontal baseline */}
              <line
                x1={padL}
                y1={padT + plotH}
                x2={svgW - padR}
                y2={padT + plotH}
                stroke="#e3e8df"
                strokeWidth="1.2"
              />

              {/* Area + Line */}
              <path d={areaPath} fill="url(#mpiAreaFill)" />
              <path
                d={linePath}
                fill="none"
                stroke={isRising ? '#2d7a47' : '#c04b39'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interactive Data Points */}
              {points.map((pt) => {
                const isActive = pt.idx === spotlightIdx
                const showLabel =
                  timeframe === '7d' ||
                  pt.idx % 2 === 0 ||
                  pt.idx === points.length - 1

                return (
                  <g
                    key={pt.day}
                    className="mpi-point-group"
                    onMouseEnter={() => setHoveredIndex(pt.idx)}
                    onClick={() => setHoveredIndex(pt.idx)}
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={14}
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                    />
                    {isActive && (
                      <line
                        x1={pt.x}
                        y1={pt.y}
                        x2={pt.x}
                        y2={padT + plotH}
                        stroke="#c5b48c"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 6.5 : 4.2}
                      fill={isActive ? '#fff' : isRising ? '#2d7a47' : '#c04b39'}
                      stroke={isRising ? '#2d7a47' : '#c04b39'}
                      strokeWidth={isActive ? 3 : 2}
                    />
                    {showLabel && (
                      <text
                        x={pt.x}
                        y={svgH - 10}
                        textAnchor="middle"
                        className={`mpi-svg-day-label ${isActive ? 'active' : ''}`}
                      >
                        {pt.day}
                      </text>
                    )}
                  </g>
                )
              })}
            </svg>
          </div>
        </div>

        {/* Plain-Language Farmer Decision Card */}
        <aside className="mpi-story-card">
          <div className="mpi-story-top">
            <span className={`mpi-rec-pill tone-${activeCrop.story.tone}`}>
              {activeCrop.story.recommendation}
            </span>
            <h3>{activeCrop.story.headline}</h3>
          </div>

          <div className="mpi-story-points">
            <div className="mpi-story-item">
              <span className="mpi-story-icon" aria-hidden="true">🕒</span>
              <div>
                <strong>When to sell</strong>
                <p>{activeCrop.story.whenToSell}</p>
              </div>
            </div>

            <div className="mpi-story-item">
              <span className="mpi-story-icon" aria-hidden="true">📍</span>
              <div>
                <strong>Where to sell</strong>
                <p>{activeCrop.story.whereToSell}</p>
              </div>
            </div>

            <div className="mpi-story-item">
              <span className="mpi-story-icon" aria-hidden="true">🌾</span>
              <div>
                <strong>Harvest &amp; grading tip</strong>
                <p>{activeCrop.story.harvestTip}</p>
              </div>
            </div>
          </div>

          <div className="mpi-pulse-note">
            <span>Why prices are moving:</span> {activeCrop.story.marketPulse}
          </div>

          {onOpenAdvisor && (
            <button
              type="button"
              className="mpi-advisor-cta"
              onClick={() => onOpenAdvisor(activeCrop.name)}
            >
              ✦ Calculate my {activeCrop.name} profit in Smart Sell Advisor →
            </button>
          )}
        </aside>
      </div>

      {/* Market Comparison Across Mandis */}
      <div className="market-comparison-card">
        <div className="mpi-comparison-header">
          <div>
            <h3>Compare Nearby Mandis for {activeCrop.name}</h3>
            <p>
              See gross sample price, distance from farm, demand strength and
              estimated net return after transport.
            </p>
          </div>

          <div className="mpi-sort-pills" role="group" aria-label="Sort markets">
            <button
              type="button"
              className={marketSort === 'price' ? 'active' : ''}
              onClick={() => setMarketSort('price')}
            >
              Highest Price
            </button>
            <button
              type="button"
              className={marketSort === 'net' ? 'active' : ''}
              onClick={() => setMarketSort('net')}
            >
              Best Net Return
            </button>
            <button
              type="button"
              className={marketSort === 'distance' ? 'active' : ''}
              onClick={() => setMarketSort('distance')}
            >
              Nearest Mandi
            </button>
          </div>
        </div>

        <div className="mpi-market-list">
          {displayedMarkets.map((market, index) => {
            const netEstimate = market.price - market.estTransportPerQtl
            const barWidth = Math.max(
              22,
              Math.round((market.price / maxMarketPrice) * 100),
            )
            const isTopPrice = market.name === highestMarket.name
            const isBestNet = market.name === bestNetMarket.name

            return (
              <div
                className={`mpi-market-row ${index === 0 ? 'top-pick' : ''}`}
                key={market.name}
              >
                <div className="mpi-market-main">
                  <div className="market-row-info">
                    <span className="market-rank">{index + 1}</span>
                    <div>
                      <div className="mpi-market-title-line">
                        <strong>{market.name}</strong>
                        <span className="mpi-distance-chip">
                          {market.distanceKm} km away
                        </span>
                        {isTopPrice && (
                          <span className="market-best-badge">Best Price</span>
                        )}
                        {isBestNet && (
                          <span className="mpi-net-badge">Best Net Return</span>
                        )}
                      </div>
                      <p className="mpi-market-note">{market.note}</p>
                    </div>
                  </div>

                  <div className="mpi-market-bar-track" aria-hidden="true">
                    <div
                      className="mpi-market-bar-fill"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>

                <div className="mpi-market-numbers">
                  <div className="mpi-market-tags">
                    <span className={`mpi-demand-pill demand-${market.demand.toLowerCase()}`}>
                      {market.demand} Demand
                    </span>
                    <span
                      className={`mpi-trend-pill ${
                        market.trend === 'up'
                          ? 'market-up'
                          : market.trend === 'down'
                            ? 'market-down'
                            : ''
                      }`}
                    >
                      {market.trend === 'up'
                        ? '↑'
                        : market.trend === 'down'
                          ? '↓'
                          : '→'}{' '}
                      {market.trendPct}
                    </span>
                  </div>

                  <div className="mpi-price-stack">
                    <strong>{formatPrice(market.price)}</strong>
                    <small>
                      Est. net {formatPrice(netEstimate)} / qtl
                    </small>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <p className="market-disclaimer">
        Illustrative demonstration data only — sample mandi prices, arrival
        notes, and transport estimates shown above are simulated for planning
        and UI demonstration, not live APMC market rates.
      </p>
    </section>
  )
}
