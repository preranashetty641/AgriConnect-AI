import { useMemo, useState } from 'react'
import { getMarketplaceListings } from '../data/marketplaceDemo.js'
import { createDemoSmartSellAnalysis } from '../data/smartSellAdvisorDemo.js'
import './SmartSellAdvisor.css'

const quantityUnits = ['quintal', 'kg', 'tonne']

const presetCrops = [
  { name: 'Tomatoes', price: '1800', unit: 'quintal', grade: 'Grade A', emoji: '🍅' },
  { name: 'Wheat', price: '2450', unit: 'quintal', grade: 'Grade A', emoji: '🌾' },
  { name: 'Onion', price: '1650', unit: 'quintal', grade: 'Grade B', emoji: '🧅' },
  { name: 'Paddy', price: '2150', unit: 'quintal', grade: 'Grade A', emoji: '🌿' },
  { name: 'Chickpeas', price: '5400', unit: 'quintal', grade: 'Grade A', emoji: '🫘' },
  { name: 'Soybean', price: '4200', unit: 'quintal', grade: 'Grade A', emoji: '🌻' },
  { name: 'Cotton', price: '7100', unit: 'quintal', grade: 'Grade A', emoji: '⚪' },
  { name: 'Banana', price: '22', unit: 'kg', grade: 'Grade A', emoji: '🍌' },
]

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

function formatCurrency(value) {
  return `₹${currencyFormatter.format(value)}`
}

function formatSignedCurrency(value) {
  if (value > 0) return `+${formatCurrency(value)}`
  if (value < 0) return `−${formatCurrency(Math.abs(value))}`
  return formatCurrency(0)
}

function formatSignedPercent(value) {
  if (value > 0) return `+${value.toFixed(1)}%`
  if (value < 0) return `−${Math.abs(value).toFixed(1)}%`
  return '0.0%'
}

function FieldError({ id, children }) {
  return children ? <small className="smart-advisor-error" id={id}>{children}</small> : null
}

function PriceComparisonChart({ analysis, askingPrice, quantity, quantityUnit, viewMode, onViewModeChange }) {
  const isRevenueMode = viewMode === 'revenue'

  const rows = [
    {
      id: 'asking-price',
      label: 'Your Asking Price',
      sublabel: 'Snapshot baseline',
      price: askingPrice,
      gross: analysis.askingGross,
      kind: 'asking',
      diff: 0,
      diffPercent: 0,
    },
    ...analysis.comparisons.map((market) => ({
      id: market.id,
      label: market.name,
      sublabel: market.tier || market.location,
      price: market.pricePerUnit,
      gross: market.grossRevenue,
      kind: market.id === analysis.bestAlternative.id ? 'best' : 'market',
      diff: market.differencePerUnit,
      diffPercent: market.differencePercent,
    })),
  ]

  const maxVal = isRevenueMode
    ? Math.max(...rows.map((r) => r.gross), 1)
    : Math.max(...rows.map((r) => r.price), 1)

  return (
    <section className="smart-advisor-chart-card" aria-labelledby="smart-advisor-chart-title">
      <div className="smart-advisor-chart-header">
        <div>
          <span className="smart-advisor-kicker">COMPARATIVE MARKET VISUALIZATION · DEMO</span>
          <h2 id="smart-advisor-chart-title">
            {isRevenueMode ? 'Potential Gross Realization' : 'Price Spread by Market'}
          </h2>
        </div>
        <div className="smart-advisor-chart-toggle" role="group" aria-label="Chart metric switcher">
          <button
            type="button"
            className={`chart-toggle-btn${!isRevenueMode ? ' is-active' : ''}`}
            onClick={() => onViewModeChange('price')}
            aria-pressed={!isRevenueMode}
          >
            Price / {quantityUnit}
          </button>
          <button
            type="button"
            className={`chart-toggle-btn${isRevenueMode ? ' is-active' : ''}`}
            onClick={() => onViewModeChange('revenue')}
            aria-pressed={isRevenueMode}
          >
            Gross Revenue
          </button>
        </div>
      </div>

      <p className="smart-advisor-chart-caption">
        {isRevenueMode
          ? `Visualizing estimated gross revenue for ${quantity.toLocaleString('en-IN')} ${quantityUnit} across references before logistics expenses.`
          : `Comparing your asking price per ${quantityUnit} against illustrative regional reference benchmarks.`}
      </p>

      <div className="smart-advisor-chart-bars" role="list" aria-label="Comparative price chart">
        {rows.map((row) => {
          const barVal = isRevenueMode ? row.gross : row.price
          const percent = Math.max(8, (barVal / maxVal) * 100)

          return (
            <div className={`chart-bar-row is-${row.kind}`} key={row.id} role="listitem">
              <div className="chart-bar-info">
                <span className="chart-bar-title">{row.label}</span>
                <span className="chart-bar-sub">{row.sublabel}</span>
              </div>

              <div className="chart-bar-track-wrap">
                <div className="chart-bar-track">
                  <div
                    className="chart-bar-fill"
                    style={{ width: `${percent}%` }}
                  >
                    <span className="chart-bar-inner-text">
                      {isRevenueMode ? formatCurrency(row.gross) : formatCurrency(row.price)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="chart-bar-metrics">
                <strong className="chart-bar-primary">
                  {isRevenueMode ? formatCurrency(row.gross) : `${formatCurrency(row.price)}/${quantityUnit}`}
                </strong>
                {row.kind === 'asking' ? (
                  <span className="chart-tag-asking">Your Ask</span>
                ) : (
                  <span className={`chart-diff-badge ${row.diff >= 0 ? 'is-pos' : 'is-neg'}`}>
                    {formatSignedCurrency(row.diff)} ({formatSignedPercent(row.diffPercent)})
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="chart-legend-footer">
        <div className="chart-legend-items">
          <span className="legend-item"><i className="legend-swatch is-asking" /> Your asking price</span>
          <span className="legend-item"><i className="legend-swatch is-best" /> Highest illustrative benchmark</span>
          <span className="legend-item"><i className="legend-swatch is-market" /> Market references</span>
        </div>
        <small className="chart-cost-footnote">
          Notice: Gross calculations exclude transport, mandi cess (1.5%–2.5%), loading labor, and transit shrinkage.
        </small>
      </div>
    </section>
  )
}

function MarketOptionCard({ market, index, quantity, quantityUnit }) {
  const isPositive = market.differencePerUnit > 0
  const isNegative = market.differencePerUnit < 0

  return (
    <article className={`smart-advisor-market-card${market.sameState ? ' is-local-state' : ''}`}>
      <div className="market-card-topbar">
        <span className="market-index-pill">{String(index + 1).padStart(2, '0')}</span>
        <span className="market-tier-badge">{market.tier || 'Illustrative Reference'}</span>
        <span className="market-demo-tag">DEMO DATA</span>
      </div>

      <div className="market-card-name-group">
        <h3>{market.name}</h3>
        <p className="market-location-text">📍 {market.location}</p>
      </div>

      <div className="market-card-pricing-grid">
        <div className="price-box">
          <span className="price-box-label">Illustrative Price / {quantityUnit}</span>
          <strong className="price-box-val">{formatCurrency(market.pricePerUnit)}</strong>
          <span className={`diff-pill ${isPositive ? 'is-pos' : isNegative ? 'is-neg' : 'is-neutral'}`}>
            {formatSignedCurrency(market.differencePerUnit)} ({formatSignedPercent(market.differencePercent)}) vs ask
          </span>
        </div>

        <div className="gross-box">
          <span className="gross-box-label">Gross for {quantity.toLocaleString('en-IN')} {quantityUnit}</span>
          <strong className="gross-box-val">{formatCurrency(market.grossRevenue)}</strong>
          <span className={`diff-pill ${market.grossDifference > 0 ? 'is-pos' : market.grossDifference < 0 ? 'is-neg' : 'is-neutral'}`}>
            {formatSignedCurrency(market.grossDifference)} gross spread
          </span>
        </div>
      </div>

      <div className="market-card-note">
        <span className="note-icon">ℹ️</span>
        <p>{market.consideration}</p>
      </div>
    </article>
  )
}

export default function SmartSellAdvisor({
  farmerListings = [],
  initialCrop,
  initialLocation = '',
  initialQuantity = '25',
  initialQuantityUnit = 'quintal',
  initialAskingPrice = '1800',
  initialGrade = 'Grade A',
  onBack,
  onOpenMarketplace,
}) {
  const [crop, setCrop] = useState(initialCrop || 'Tomatoes')
  const [location, setLocation] = useState(initialLocation || 'Mandya, Karnataka')
  const [quantity, setQuantity] = useState(initialQuantity)
  const [quantityUnit, setQuantityUnit] = useState(initialQuantityUnit)
  const [askingPrice, setAskingPrice] = useState(initialAskingPrice)
  const [grade, setGrade] = useState(initialGrade)
  const [viewMode, setViewMode] = useState('price')
  const [touched, setTouched] = useState({})

  const marketListings = useMemo(
    () => getMarketplaceListings(farmerListings),
    [farmerListings],
  )

  const cropOptions = useMemo(
    () => [...new Set(marketListings.map((listing) => listing.name))].sort((a, b) => a.localeCompare(b)),
    [marketListings],
  )

  const locationOptions = useMemo(
    () => [...new Set(marketListings.map((listing) => listing.location).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [marketListings],
  )

  const numericQuantity = Number(quantity)
  const numericAskingPrice = Number(askingPrice)

  const errors = {
    crop: crop.trim() ? '' : 'Enter or select a crop name.',
    location: location.trim() ? '' : 'Enter your farm location or district.',
    quantity: !quantity.trim()
      ? 'Enter the quantity you plan to sell.'
      : !Number.isFinite(numericQuantity) || numericQuantity <= 0
        ? 'Quantity must be greater than zero.'
        : '',
    askingPrice: !askingPrice.trim()
      ? 'Enter your current asking price.'
      : !Number.isFinite(numericAskingPrice) || numericAskingPrice <= 0
        ? 'Asking price must be greater than zero.'
        : '',
  }

  const hasValidInputs = Object.values(errors).every((error) => !error)

  const analysis = useMemo(() => (
    hasValidInputs
      ? createDemoSmartSellAnalysis({
        crop: crop.trim(),
        location: location.trim(),
        quantity: numericQuantity,
        quantityUnit,
        askingPrice: numericAskingPrice,
        grade,
        marketListings,
      })
      : null
  ), [crop, location, numericQuantity, quantityUnit, numericAskingPrice, grade, hasValidInputs, marketListings])

  const showError = (field) => touched[field] && errors[field]
  const markTouched = (field) => () => setTouched((curr) => ({ ...curr, [field]: true }))

  const updateValue = (field, setter) => (event) => {
    setter(event.target.value)
    setTouched((curr) => ({ ...curr, [field]: true }))
  }

  const handleSelectPresetCrop = (preset) => {
    setCrop(preset.name)
    setAskingPrice(preset.price)
    setQuantityUnit(preset.unit)
    if (preset.grade) setGrade(preset.grade)
    setTouched((curr) => ({ ...curr, crop: true, askingPrice: true, unit: true }))
  }

  return (
    <section className="smart-advisor" aria-labelledby="smart-advisor-title">
      <header className="smart-advisor-hero">
        <div className="smart-advisor-hero-copy">
          <div className="smart-advisor-eyebrow-row">
            <span className="smart-advisor-eyebrow">
              <i className="pulse-dot" /> AI MARKET INTELLIGENCE · SMART SELL ADVISOR
            </span>
            <span className="smart-advisor-demo-chip">RULE-BASED DEMO</span>
          </div>
          <h1 id="smart-advisor-title">
            Sell with more<br /><span>market context.</span>
          </h1>
          <p className="smart-advisor-hero-desc">
            Compare your asking price with illustrative regional benchmarks, assess potential gross realizations, and factor in transport, fees, and perishability before committing your harvest.
          </p>
        </div>

        <div className="smart-advisor-hero-aside">
          <div className="hero-status-card">
            <span className="hero-status-icon" aria-hidden="true">✦</span>
            <div>
              <strong>Transparent Demo Intelligence</strong>
              <p>Uses rule-based heuristics and sample listings. No live feeds or guarantees.</p>
            </div>
          </div>
          {onBack && (
            <button className="smart-advisor-back-btn" type="button" onClick={onBack}>
              ← Return to Dashboard
            </button>
          )}
        </div>
      </header>

      {/* Harvest Snapshot Input Form */}
      <section className="smart-advisor-input-panel" aria-labelledby="harvest-snapshot-title">
        <div className="smart-advisor-input-heading">
          <div>
            <span className="smart-advisor-kicker">STEP 1: YOUR HARVEST SNAPSHOT</span>
            <h2 id="harvest-snapshot-title">Configure your crop & asking parameters</h2>
          </div>
          <span className="smart-advisor-live-indicator">
            <i className="live-dot" /> Dynamic live calculations
          </span>
        </div>

        {/* Quick Crop Selector Pills */}
        <div className="preset-crops-bar" aria-label="Quick preset crops">
          <span className="preset-crops-label">Quick preset:</span>
          <div className="preset-crops-pills">
            {presetCrops.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className={`preset-crop-pill${crop.toLowerCase() === preset.name.toLowerCase() ? ' is-selected' : ''}`}
                onClick={() => handleSelectPresetCrop(preset)}
                title={`Quick select ${preset.name} with demo defaults`}
              >
                <span>{preset.emoji}</span>
                <span>{preset.name}</span>
              </button>
            ))}
          </div>
        </div>

        <form className="smart-advisor-input-grid" onSubmit={(event) => event.preventDefault()} noValidate>
          {/* Crop Input */}
          <div className="smart-advisor-field">
            <label htmlFor="advisor-crop">Crop Name</label>
            <input
              id="advisor-crop"
              type="text"
              list="advisor-crop-options"
              value={crop}
              onChange={updateValue('crop', setCrop)}
              onBlur={markTouched('crop')}
              placeholder="e.g. Tomatoes, Wheat, Cotton..."
              autoComplete="off"
              aria-invalid={Boolean(showError('crop'))}
              aria-describedby={showError('crop') ? 'advisor-crop-error' : 'advisor-crop-hint'}
            />
            <datalist id="advisor-crop-options">
              {cropOptions.map((opt) => <option value={opt} key={opt} />)}
            </datalist>
            <small className="smart-advisor-field-hint" id="advisor-crop-hint">
              Select a listed crop or type any custom crop name.
            </small>
            <FieldError id="advisor-crop-error">{showError('crop')}</FieldError>
          </div>

          {/* Location Input */}
          <div className="smart-advisor-field">
            <label htmlFor="advisor-location">Farm / District Location</label>
            <input
              id="advisor-location"
              type="text"
              list="advisor-location-options"
              value={location}
              onChange={updateValue('location', setLocation)}
              onBlur={markTouched('location')}
              placeholder="District, State (e.g. Mandya, Karnataka)"
              autoComplete="address-level2"
              aria-invalid={Boolean(showError('location'))}
              aria-describedby={showError('location') ? 'advisor-location-error' : 'advisor-location-hint'}
            />
            <datalist id="advisor-location-options">
              {locationOptions.map((opt) => <option value={opt} key={opt} />)}
            </datalist>
            <small className="smart-advisor-field-hint" id="advisor-location-hint">
              Used to identify nearest local and regional reference mandis.
            </small>
            <FieldError id="advisor-location-error">{showError('location')}</FieldError>
          </div>

          {/* Quantity Input */}
          <div className="smart-advisor-field">
            <label htmlFor="advisor-quantity">Harvest Volume to Sell</label>
            <input
              id="advisor-quantity"
              type="number"
              min="0.1"
              step="any"
              inputMode="decimal"
              value={quantity}
              onChange={updateValue('quantity', setQuantity)}
              onBlur={markTouched('quantity')}
              aria-invalid={Boolean(showError('quantity'))}
              aria-describedby={showError('quantity') ? 'advisor-quantity-error' : undefined}
            />
            <FieldError id="advisor-quantity-error">{showError('quantity')}</FieldError>
          </div>

          {/* Unit Selector */}
          <div className="smart-advisor-field">
            <label htmlFor="advisor-unit">Quantity Unit</label>
            <select
              id="advisor-unit"
              value={quantityUnit}
              onChange={updateValue('unit', setQuantityUnit)}
            >
              {quantityUnits.map((u) => (
                <option key={u} value={u}>
                  {u} {u === 'quintal' ? '(100 kg)' : u === 'tonne' ? '(1,000 kg)' : '(1 kg)'}
                </option>
              ))}
            </select>
          </div>

          {/* Asking Price Input */}
          <div className="smart-advisor-field">
            <label htmlFor="advisor-asking-price">Your Asking Price (per {quantityUnit})</label>
            <div className="price-input-wrapper">
              <span className="price-currency-symbol" aria-hidden="true">₹</span>
              <input
                id="advisor-asking-price"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={askingPrice}
                onChange={updateValue('askingPrice', setAskingPrice)}
                onBlur={markTouched('askingPrice')}
                aria-invalid={Boolean(showError('askingPrice'))}
                aria-describedby={showError('askingPrice') ? 'advisor-asking-price-error' : undefined}
              />
            </div>
            <FieldError id="advisor-asking-price-error">{showError('askingPrice')}</FieldError>
          </div>

          {/* Grade / Quality */}
          <div className="smart-advisor-field">
            <label htmlFor="advisor-grade">Crop Quality / Grade (Optional)</label>
            <select
              id="advisor-grade"
              value={grade}
              onChange={updateValue('grade', setGrade)}
            >
              <option value="">Not specified</option>
              <option value="Grade A">Grade A (Premium / Export Quality)</option>
              <option value="Grade B">Grade B (Standard / FAQ)</option>
              <option value="Grade C">Grade C (Processing / Fair Quality)</option>
            </select>
            <small className="smart-advisor-field-hint">
              Helps evaluate quality premium potential against standard mandi averages.
            </small>
          </div>
        </form>
      </section>

      {/* Analysis & Results */}
      {analysis ? (
        <>
          {/* Revenue Calculator Summary Strip */}
          <section className="smart-advisor-revenue-strip" aria-label="Dynamic revenue calculations">
            <div className="revenue-strip-card is-farmer-ask">
              <span className="strip-card-kicker">AT YOUR ASKING PRICE</span>
              <strong className="strip-card-amount">{formatCurrency(analysis.askingGross)}</strong>
              <small className="strip-card-sub">
                Gross revenue at {formatCurrency(numericAskingPrice)}/{quantityUnit}
              </small>
            </div>

            <div className="revenue-strip-card is-highlight">
              <span className="strip-card-kicker">TOP ILLUSTRATIVE BENCHMARK</span>
              <strong className="strip-card-amount">{formatCurrency(analysis.bestAlternative.grossRevenue)}</strong>
              <small className="strip-card-sub">
                {analysis.bestAlternative.name} ({formatCurrency(analysis.bestAlternative.pricePerUnit)}/{quantityUnit})
              </small>
            </div>

            <div className={`revenue-strip-card is-spread ${analysis.grossDifference >= 0 ? 'is-positive' : 'is-negative'}`}>
              <span className="strip-card-kicker">ESTIMATED GROSS SPREAD</span>
              <strong className="strip-card-amount">{formatSignedCurrency(analysis.grossDifference)}</strong>
              <small className="strip-card-sub">
                {analysis.grossDifference >= 0 ? 'Potential gross upside vs ask' : 'Gross difference vs ask'}
              </small>
            </div>

            <div className="revenue-strip-card is-disclaimer-card">
              <span className="strip-card-kicker">GROSS REVENUE NOTE</span>
              <p className="strip-disclaimer-text">
                ⚠️ All figures represent <strong>gross realization</strong>. Transport, mandi taxes, loading labor, and spoilage have <strong>not</strong> been deducted.
              </p>
            </div>
          </section>

          {/* Visualization and Advisor Recommendation Grid */}
          <div className="smart-advisor-analysis-grid">
            {/* Visual Comparison Chart */}
            <PriceComparisonChart
              analysis={analysis}
              askingPrice={numericAskingPrice}
              quantity={numericQuantity}
              quantityUnit={quantityUnit}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />

            {/* Smart Sell Advisor Recommendation Box */}
            <aside className="smart-advisor-recommendation" aria-labelledby="advisor-recommendation-title">
              <div className="recommendation-header">
                <span className="recommendation-star" aria-hidden="true">✳</span>
                <div>
                  <span className="smart-advisor-kicker">CONTEXT-AWARE RECOMMENDATION</span>
                  <h2 id="advisor-recommendation-title">Smart Sell Advisory</h2>
                </div>
              </div>

              <div className="recommendation-position-pill">
                <span className="position-label">Market Positioning:</span>
                <strong className="position-value">{analysis.marketPositioning}</strong>
              </div>

              <p className="recommendation-price-summary">{analysis.priceSummary}</p>

              <div className="recommendation-best-card">
                <div className="best-top">
                  <span className="best-tag">TOP ILLUSTRATIVE REFERENCE</span>
                  <span className="best-diff-tag">
                    {formatSignedCurrency(analysis.bestAlternative.grossDifference)} gross
                  </span>
                </div>
                <h3>{analysis.bestAlternative.name}</h3>
                <p className="best-location">📍 {analysis.bestAlternative.location} · {analysis.bestAlternative.tier}</p>
                <p className="best-reason">{analysis.reason}</p>
              </div>

              <div className="recommendation-meta-row">
                <div className="meta-item">
                  <span className="meta-label">Basis of comparison</span>
                  <strong className="meta-val">{analysis.basis}</strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Produce Storability</span>
                  <strong className="meta-val">{analysis.perishability.badge}</strong>
                </div>
              </div>
            </aside>
          </div>

          {/* 4 Illustrative Market Comparison Cards */}
          <section className="smart-advisor-markets-section" aria-labelledby="markets-section-title">
            <div className="markets-section-header">
              <div>
                <span className="smart-advisor-kicker">STEP 2: DETAILED BENCHMARK COMPARISONS</span>
                <h2 id="markets-section-title">Illustrative Regional & Terminal Markets</h2>
                <p className="markets-section-desc">
                  Review 4 illustrative market references calibrated for {crop} and your entered volume of {numericQuantity.toLocaleString('en-IN')} {quantityUnit}.
                </p>
              </div>
              <span className="demo-data-badge">FICTIONAL DEMO REFERENCES</span>
            </div>

            <div className="smart-advisor-market-grid">
              {analysis.comparisons.map((market, index) => (
                <MarketOptionCard
                  market={market}
                  index={index}
                  quantity={numericQuantity}
                  quantityUnit={quantityUnit}
                  key={market.id}
                />
              ))}
            </div>
          </section>

          {/* Practical Trade & Reality Checks */}
          <section className="smart-advisor-practical-section" aria-labelledby="practical-checks-title">
            <div className="practical-heading">
              <span className="smart-advisor-kicker">STEP 3: PRACTICAL REALITY CHECKS</span>
              <h2 id="practical-checks-title">Weighing Net Earnings Over Gross Figures</h2>
              <p>A higher gross price in a distant mandi does not automatically translate to more cash in hand.</p>
            </div>

            <div className="practical-grid">
              <article className="practical-card">
                <div className="practical-number">01</div>
                <h3>Transport, Mandi Fees & Handling</h3>
                <p>{analysis.transportReality}</p>
                <p className="practical-tip">
                  <strong>Practical Tip:</strong> Estimate ₹40–₹90 per quintal per 100 km for freight. If the price difference is less than transit expense, selling locally or at farmgate is more profitable.
                </p>
              </article>

              <article className="practical-card">
                <div className="practical-number">02</div>
                <h3>Perishability & Spoilage Risks</h3>
                <p>
                  <strong>{analysis.perishability.level}:</strong> {analysis.perishability.guidance}
                </p>
                <p className="practical-tip">
                  <strong>Transit Guideline:</strong> {analysis.perishability.transitCaution}
                </p>
              </article>

              <article className="practical-card">
                <div className="practical-number">03</div>
                <h3>Actionable Selling Strategy</h3>
                <p>{analysis.sellingStrategy}</p>
                <p className="practical-tip">
                  <strong>Quality & Bidding:</strong> {analysis.qualityNote}
                </p>
              </article>
            </div>
          </section>

          {/* Direct Action Call to Action */}
          {onOpenMarketplace && (
            <div className="advisor-marketplace-cta">
              <div className="cta-copy">
                <h3>Ready to test buyer demand for your {crop}?</h3>
                <p>Browse active buyer bids or create a direct listing in the AgriConnect marketplace.</p>
              </div>
              <button
                type="button"
                className="cta-marketplace-btn"
                onClick={() => onOpenMarketplace(crop)}
              >
                Find {crop} bids in Marketplace ↗
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="smart-advisor-invalid-state" role="status">
          <span className="invalid-icon" aria-hidden="true">↗</span>
          <div>
            <strong>Complete the harvest snapshot parameters above to run analysis.</strong>
            <p>Ensure you have entered a valid crop name, location, and positive numbers for quantity and asking price.</p>
          </div>
        </div>
      )}

      {/* Prominent Demo & Regulatory Disclaimer */}
      <footer className="smart-advisor-footer-disclaimer">
        <p>
          <strong>Demo Notice & Transparency Statement:</strong> Smart Sell Advisor is an illustrative decision-support prototype. Market names, benchmark prices, and calculated differences represent simulated demo data to demonstrate platform capabilities. They do not represent live market feeds, verified real-time mandi prices, or guaranteed purchase commitments. AgriConnect AI recommends verifying all transportation quotes, APMC cess, and buyer terms prior to commercial dispatch.
        </p>
      </footer>
    </section>
  )
}
