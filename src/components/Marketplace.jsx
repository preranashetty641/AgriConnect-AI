import { useEffect, useMemo, useRef, useState } from 'react'
import { getMarketplaceListings } from '../data/marketplaceDemo.js'
import { getCrops, submitBid } from '../api.js'
import BuyerOrders from './BuyerOrders.jsx'
import './Marketplace.css'

const kilogramsPerUnit = { kg: 1, quintal: 100, tonne: 1000 }

const priceFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

function formatPrice(price) {
  return `₹${priceFormatter.format(Number(price) || 0)}`
}

function formatQuantity(listing) {
  return `${Number(listing.quantityValue).toLocaleString('en-IN')} ${listing.quantityUnit}`
}

function pricePerKilogram(listing) {
  return listing.expectedPrice / (kilogramsPerUnit[listing.quantityUnit] ?? 1)
}

function quantityInKilograms(listing) {
  return listing.quantityValue * (kilogramsPerUnit[listing.quantityUnit] ?? 1)
}

function formatListingDate(value) {
  if (!value) return 'Not specified'

  const date = new Date(`${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return 'Not specified'

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function mapDatabaseCrop(crop) {
  return {
    ...crop,
    id: crop.id,
    name: crop.name,
    category: crop.category || 'Other',
    location: crop.location || '',
    quantityValue: Number(crop.quantity || 0),
    quantityUnit: crop.unit || 'kg',
    expectedPrice: Number(crop.price || 0),
    grade: crop.quality || '',
    harvestDate: crop.harvest_date || crop.harvestDate || '',
    availableUntil: crop.available_until || crop.availableUntil || '',
    description: crop.description || '',
    sellerName: crop.seller_name || crop.sellerName || 'Farmer',
    farmName: crop.farm_name || crop.farmName || '',
    postedLabel: 'Database listing',
    sortRank: Number(crop.id || 0),
    source: 'Farmer listing',
  }
}

function getIllustrativeReferencePrice(listing) {
  const seed = String(listing.id).split('').reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0,
  )
  const adjustment = ((seed % 11) - 5) / 100
  return Math.max(1, Math.round(listing.expectedPrice * (1 + adjustment)))
}

function getPriceComparison(price, referencePrice) {
  const difference = price / referencePrice - 1
  if (difference < -0.03) return { label: 'Below reference', tone: 'below' }
  if (difference > 0.03) return { label: 'Above reference', tone: 'above' }
  return { label: 'Near reference', tone: 'near' }
}

function CropPhoto({ listing, onImageClick }) {
  const [imageFailed, setImageFailed] = useState(false)

  const image = listing.imageUrl && !imageFailed ? (
    <img
      src={listing.imageUrl}
      alt={`${listing.name} photograph`}
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  ) : (
    <div
      className="marketplace-photo-unavailable"
      role="img"
      aria-label={`${listing.name} photo unavailable`}
    >
      <span>{listing.icon || '🌱'} {listing.name}</span>
    </div>
  )

  return (
    <div className="marketplace-photo">
      {onImageClick ? (
        <button
          type="button"
          className="marketplace-photo-open"
          onClick={onImageClick}
          aria-label={`View details for ${listing.name}`}
        >
          {image}
        </button>
      ) : image}

      {listing.imageCredit && listing.imageSourceUrl && (
        <a
          className="marketplace-photo-credit"
          href={listing.imageSourceUrl}
          target="_blank"
          rel="noreferrer"
        >
          Photo: {listing.imageCredit}
        </a>
      )}

      <span className="marketplace-demo-badge">FARMER LISTING</span>
      <span className="marketplace-freshness">
        {listing.postedLabel || 'Database listing'}
      </span>
    </div>
  )
}

function MarketplaceHeader({
  onBackToLanding,
  onOpenFarmerDashboard,
  onOpenBuyerOrders,
}) {
  return (
    <header className="marketplace-topbar">
      <a
        className="marketplace-brand"
        href="#marketplace-top"
        aria-label="AgriConnect AI marketplace"
      >
        <span className="marketplace-brand-mark" aria-hidden="true">✳</span>
        <span>AgriConnect<span> AI</span></span>
      </a>

      <nav className="marketplace-header-actions" aria-label="Marketplace navigation">
        <button
          type="button"
          className="marketplace-return-link"
          onClick={onBackToLanding}
        >
          <span aria-hidden="true">←</span> Landing page
        </button>

        <button
          type="button"
          className="marketplace-farmer-link"
          onClick={onOpenBuyerOrders}
        >
          My Orders <span aria-hidden="true">↗</span>
        </button>

        <button
          type="button"
          className="marketplace-farmer-link"
          onClick={onOpenFarmerDashboard}
        >
          Farmer workspace <span aria-hidden="true">↗</span>
        </button>
      </nav>
    </header>
  )
}

function PriceContext({ listings }) {
  const examples = ['Stone-ground Ragi', 'Premium Tomatoes', 'Alphonso Mangoes']
    .map((name) => listings.find((listing) => listing.name === name))
    .filter(Boolean)

  return (
    <aside className="marketplace-context" aria-labelledby="market-context-title">
      <div className="marketplace-context-heading">
        <span className="marketplace-context-icon" aria-hidden="true">✦</span>
        <div>
          <span className="marketplace-context-kicker">MARKET CONTEXT · DEMO</span>
          <h2 id="market-context-title">A little more price clarity.</h2>
        </div>
      </div>

      <p className="marketplace-context-copy">
        Example asking prices from sample listings—not live market rates or verified predictions.
      </p>

      <div className="marketplace-price-examples">
        {examples.map((listing) => (
          <div className="marketplace-price-example" key={listing.id}>
            <span>{listing.name}</span>
            <strong>
              {formatPrice(listing.expectedPrice)} <small>/{listing.quantityUnit}</small>
            </strong>
          </div>
        ))}
      </div>

      <span className="marketplace-context-footnote">
        Compare listings in context. A sample price is not a market recommendation.
      </span>
    </aside>
  )
}

function ListingCard({ listing, featured, onViewDetails }) {
  return (
    <article className={`marketplace-listing-card${featured ? ' is-featured' : ''}`}>
      <CropPhoto listing={listing} onImageClick={() => onViewDetails(listing)} />

      <div className="marketplace-listing-copy">
        <div className="marketplace-listing-kicker">
          <span>{listing.category}</span>
          <span className="marketplace-quality">{listing.grade || 'Quality noted'}</span>
        </div>

        <h3>
          <button
            type="button"
            className="marketplace-listing-title"
            onClick={() => onViewDetails(listing)}
          >
            {listing.name}
          </button>
        </h3>

        <p className="marketplace-seller-line">
          <span aria-hidden="true">⌖</span>
          {listing.sellerName || 'Farmer'} · {listing.location || 'Location not provided'}
        </p>

        <div className="marketplace-listing-stats">
          <div>
            <span>AVAILABLE</span>
            <strong>{formatQuantity(listing)}</strong>
          </div>
          <div>
            <span>ASKING PRICE</span>
            <strong>
              {formatPrice(listing.expectedPrice)} <small>/{listing.quantityUnit}</small>
            </strong>
          </div>
        </div>

        <div className="marketplace-listing-footer">
          <span className="marketplace-farm-name">
            {listing.farmName || 'Farm listing'}
          </span>
          <button type="button" onClick={() => onViewDetails(listing)}>
            View details <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </article>
  )
}

function SellerProfile({ listing }) {
  const sellerName = listing.sellerName || 'Farmer'
  const initials = sellerName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <section className="marketplace-seller-profile" aria-label="Seller profile">
      <div className="marketplace-seller-avatar" aria-hidden="true">
        {initials}
      </div>

      <div className="marketplace-seller-info">
        <span className="marketplace-panel-kicker">SELLER PROFILE</span>
        <h3>{sellerName}</h3>
        <p>{listing.farmName || 'Farm listing'} · {listing.location || 'Location not provided'}</p>
        <span className="marketplace-seller-verification">Profile · not verified</span>
      </div>
    </section>
  )
}

function PriceLens({ listing, referencePrice }) {
  const maximum = Math.max(listing.expectedPrice, referencePrice)

  const askingWidth = Math.max(12, (listing.expectedPrice / maximum) * 100)
  const referenceWidth = Math.max(12, (referencePrice / maximum) * 100)

  return (
    <section className="marketplace-price-lens">
      <div className="marketplace-price-lens-heading">
        <span className="marketplace-panel-kicker">PRICE LENS · ILLUSTRATIVE</span>
        <h3>Compare before you offer.</h3>
      </div>

      <div className="marketplace-price-lens-values">
        <div>
          <span>Farmer asking price</span>
          <strong>{formatPrice(listing.expectedPrice)} <small>/{listing.quantityUnit}</small></strong>
        </div>
        <div>
          <span>Illustrative reference</span>
          <strong>{formatPrice(referencePrice)} <small>/{listing.quantityUnit}</small></strong>
        </div>
      </div>

      <div className="marketplace-price-bars">
        <div className="marketplace-price-bar-row">
          <span>Asking</span>
          <div className="marketplace-price-bar-track">
            <i style={{ width: `${askingWidth}%` }} />
          </div>
          <strong>{formatPrice(listing.expectedPrice)}</strong>
        </div>

        <div className="marketplace-price-bar-row is-reference">
          <span>Reference</span>
          <div className="marketplace-price-bar-track">
            <i style={{ width: `${referenceWidth}%` }} />
          </div>
          <strong>{formatPrice(referencePrice)}</strong>
        </div>
      </div>

      <p className="marketplace-price-lens-note">
        Fictional comparison generated for this demo only. It is not live market data or a price recommendation.
      </p>
    </section>
  )
}

function DemoBidForm({ listing, referencePrice }) {
  const [buyerName, setBuyerName] = useState('')
  const [buyerEmail, setBuyerEmail] = useState('')
  const [bidPrice, setBidPrice] = useState(String(listing.expectedPrice))
  const [quantity, setQuantity] = useState('1')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [submitError, setSubmitError] = useState('')

  const numericPrice = bidPrice.trim() ? Number(bidPrice) : Number.NaN
  const numericQuantity = quantity.trim() ? Number(quantity) : Number.NaN

  const validTotal =
    Number.isFinite(numericPrice) &&
    numericPrice > 0 &&
    Number.isFinite(numericQuantity) &&
    numericQuantity > 0 &&
    numericQuantity <= Number(listing.quantityValue)

  const totalBidAmount = validTotal
    ? Math.round(numericPrice * numericQuantity * 100) / 100
    : 0

  const priceComparison = numericPrice > 0
    ? getPriceComparison(numericPrice, referencePrice)
    : null

  const updateField = (field, setter) => (event) => {
    setter(event.target.value)
    setErrors((current) => ({ ...current, [field]: '' }))
    setSubmitError('')
    setSuccessMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}

    if (!buyerName.trim()) {
      nextErrors.buyerName = 'Enter your name.'
    }

    if (!buyerEmail.trim()) {
      nextErrors.buyerEmail = 'Enter your email.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim())) {
      nextErrors.buyerEmail = 'Enter a valid email address.'
    }

    if (!bidPrice.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      nextErrors.price = 'Enter a valid bid price.'
    }

    if (!quantity.trim() || !Number.isFinite(numericQuantity) || numericQuantity <= 0) {
      nextErrors.quantity = 'Enter a valid quantity greater than zero.'
    } else if (numericQuantity > Number(listing.quantityValue)) {
      nextErrors.quantity = `Only ${formatQuantity(listing)} is available.`
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    setSubmitError('')
    setSuccessMessage('')

    try {
      await submitBid({
        crop_id: listing.id,
        buyer_name: buyerName.trim(),
        buyer_email: buyerEmail.trim(),
        quantity: numericQuantity,
        offered_price: numericPrice,
        message: message.trim(),
      })

      setSuccessMessage('Your bid has been successfully submitted and saved!')
      setBuyerName('')
      setBuyerEmail('')
      setMessage('')
      setQuantity('1')
    } catch (error) {
      setSubmitError(error.message || 'Could not submit your bid. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="marketplace-bid-panel" aria-labelledby="marketplace-bid-title">
      <div className="marketplace-bid-panel-heading">
        <div>
          <span className="marketplace-panel-kicker">BUYER OFFER</span>
          <h3 id="marketplace-bid-title">Make an offer that works for you.</h3>
        </div>
      </div>

      <form
        className="marketplace-bid-form"
        id="marketplace-bid-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <label className="marketplace-bid-field">
          <span>Your name</span>
          <input
            type="text"
            value={buyerName}
            onChange={updateField('buyerName', setBuyerName)}
            placeholder="Enter your name"
          />
          {errors.buyerName && (
            <small className="marketplace-bid-error">{errors.buyerName}</small>
          )}
        </label>

        <label className="marketplace-bid-field">
          <span>Email address</span>
          <input
            type="email"
            value={buyerEmail}
            onChange={updateField('buyerEmail', setBuyerEmail)}
            placeholder="you@example.com"
          />
          {errors.buyerEmail && (
            <small className="marketplace-bid-error">{errors.buyerEmail}</small>
          )}
        </label>

        <label className="marketplace-bid-field" htmlFor="marketplace-bid-price">
          <span>Your bid per {listing.quantityUnit}</span>
          <span className="marketplace-bid-input">
            <span aria-hidden="true">₹</span>
            <input
              id="marketplace-bid-price"
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={bidPrice}
              onChange={updateField('price', setBidPrice)}
            />
          </span>
          {errors.price && (
            <small className="marketplace-bid-error">{errors.price}</small>
          )}
        </label>

        <label className="marketplace-bid-field" htmlFor="marketplace-bid-quantity">
          <span>Quantity ({listing.quantityUnit})</span>
          <input
            id="marketplace-bid-quantity"
            type="number"
            min="0.01"
            max={listing.quantityValue}
            step="any"
            inputMode="decimal"
            value={quantity}
            onChange={updateField('quantity', setQuantity)}
          />
          <small>Available: {listing.quantityValue} {listing.quantityUnit}</small>
          {errors.quantity && (
            <small className="marketplace-bid-error">{errors.quantity}</small>
          )}
        </label>

        <label className="marketplace-bid-field">
          <span>Message to farmer (optional)</span>
          <textarea
            value={message}
            onChange={updateField('message', setMessage)}
            placeholder="Write a message about your offer..."
            rows="3"
          />
        </label>

        <div className="marketplace-bid-total" aria-live="polite">
          <span>Estimated total offer</span>
          <strong>{formatPrice(totalBidAmount)}</strong>
          <small>
            {validTotal
              ? `${numericQuantity} ${listing.quantityUnit} × ${formatPrice(numericPrice)}`
              : 'Enter a valid price and quantity'}
          </small>
        </div>

        {priceComparison && (
          <p className={`marketplace-bid-comparison is-${priceComparison.tone}`}>
            Your offer is {priceComparison.label.toLowerCase()} against the illustrative reference price.
          </p>
        )}

        <button
          type="submit"
          className="marketplace-submit-bid"
          disabled={submitting}
        >
          {submitting ? 'Submitting bid...' : 'Submit bid'}
        </button>
      </form>

      {successMessage && (
        <p className="marketplace-bid-success" role="status">
          <span aria-hidden="true">✓</span> {successMessage}
        </p>
      )}

      {submitError && (
        <p className="marketplace-bid-error" role="alert">
          {submitError}
        </p>
      )}

      <p className="marketplace-bid-disclaimer">
        Your bid is submitted to the AgriConnect backend. The farmer can review it in the bid management section.
      </p>
    </section>
  )
}

function ListingDetails({ listing, onClose, headingRef }) {
  if (!listing) return null

  const referencePrice = getIllustrativeReferencePrice(listing)
  const minimumQuantity = Math.min(
    Number(listing.minimumPurchaseQuantity ?? 1),
    Number(listing.quantityValue),
  )

  return (
    <section className="marketplace-details" aria-labelledby="marketplace-details-title">
      <div className="marketplace-details-lead">
        <div className="marketplace-details-image">
          <CropPhoto key={listing.id} listing={listing} />
        </div>

        <div className="marketplace-details-copy">
          <div className="marketplace-details-topline">
            <span className="marketplace-detail-kicker">CROP DETAILS · DATABASE LISTING</span>
            <button
              type="button"
              className="marketplace-details-close"
              onClick={onClose}
            >
              <span aria-hidden="true">←</span> Back to listings
            </button>
          </div>

          <div className="marketplace-details-tags">
            <span>{listing.category}</span>
            <span>{listing.grade || 'Quality not specified'}</span>
          </div>

          <h2 id="marketplace-details-title" ref={headingRef} tabIndex="-1">
            {listing.name}
          </h2>

          <p className="marketplace-details-location">
            <span aria-hidden="true">⌖</span> {listing.location || 'Location not provided'}
          </p>

          <p className="marketplace-details-description">
            {listing.description || 'No description provided.'}
          </p>

          <div className="marketplace-details-stats">
            <div>
              <span>AVAILABLE NOW</span>
              <strong>{formatQuantity(listing)}</strong>
            </div>
            <div>
              <span>FARMER ASKING</span>
              <strong>{formatPrice(listing.expectedPrice)} <small>/{listing.quantityUnit}</small></strong>
            </div>
            <div>
              <span>MINIMUM PURCHASE</span>
              <strong>{minimumQuantity} {listing.quantityUnit}</strong>
            </div>
          </div>

          <div className="marketplace-details-dates">
            <div>
              <span>HARVEST DATE</span>
              <strong>{formatListingDate(listing.harvestDate)}</strong>
            </div>
            <div>
              <span>AVAILABLE UNTIL</span>
              <strong>
                {listing.availableUntil
                  ? formatListingDate(listing.availableUntil)
                  : 'No end date set'}
              </strong>
            </div>
          </div>

          <a className="marketplace-place-bid-link" href="#marketplace-bid-form">
            Place a bid <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      <div className="marketplace-details-panels">
        <SellerProfile listing={listing} />
        <PriceLens listing={listing} referencePrice={referencePrice} />
      </div>

      <DemoBidForm
        key={listing.id}
        listing={listing}
        referencePrice={referencePrice}
      />

      <p className="marketplace-details-note">
        Crop, seller and asking price are database listing details. Reference prices are illustrative.
      </p>
    </section>
  )
}

export default function Marketplace({
  onBackToLanding,
  onOpenFarmerDashboard,
  initialSearch = '',
}) {
  const [search, setSearch] = useState(initialSearch)
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [sortBy, setSortBy] = useState('recent')
  const [selectedListing, setSelectedListing] = useState(null)
  const [showBuyerOrders, setShowBuyerOrders] = useState(false)

  const [databaseCrops, setDatabaseCrops] = useState([])
  const [loadingCrops, setLoadingCrops] = useState(true)
  const [cropLoadError, setCropLoadError] = useState('')

  const detailsHeadingRef = useRef(null)

  useEffect(() => {
    async function loadDatabaseCrops() {
      try {
        const data = await getCrops()
        setDatabaseCrops(Array.isArray(data) ? data.map(mapDatabaseCrop) : [])
        setCropLoadError('')
      } catch (error) {
        console.error('Marketplace crop loading error:', error)
        setCropLoadError(
          'Could not load crops from the database. Make sure the backend is running.',
        )
      } finally {
        setLoadingCrops(false)
      }
    }

    loadDatabaseCrops()
  }, [])

  const listings = useMemo(
    () => getMarketplaceListings(databaseCrops),
    [databaseCrops],
  )

  const categories = useMemo(
    () => [...new Set(listings.map((listing) => listing.category))].sort(),
    [listings],
  )

  const locations = useMemo(
    () => [...new Set(listings.map((listing) => listing.location).filter(Boolean))].sort(),
    [listings],
  )

  const filteredListings = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    const filtered = listings.filter((listing) => {
      const searchableFields = [
        listing.name,
        listing.category,
        listing.location,
        listing.sellerName,
        listing.farmName,
        listing.grade,
        listing.description,
      ]

      const matchesSearch =
        !normalizedSearch ||
        searchableFields.some(
          (value) =>
            typeof value === 'string' &&
            value.toLowerCase().includes(normalizedSearch),
        ) ||
        (listing.searchTerms || []).some((term) => {
          const normalizedTerm = term.toLowerCase()
          return normalizedTerm === normalizedSearch ||
            normalizedTerm.split(/[\s/-]+/).some((word) => word.startsWith(normalizedSearch))
        })

      return matchesSearch &&
        (!category || listing.category === category) &&
        (!location || listing.location === location)
    })

    return filtered.sort((first, second) => {
      if (sortBy === 'price-low') {
        return pricePerKilogram(first) - pricePerKilogram(second)
      }
      if (sortBy === 'price-high') {
        return pricePerKilogram(second) - pricePerKilogram(first)
      }
      if (sortBy === 'quantity-high') {
        return quantityInKilograms(second) - quantityInKilograms(first)
      }
      return second.sortRank - first.sortRank
    })
  }, [category, listings, location, search, sortBy])

  useEffect(() => {
    if (selectedListing) detailsHeadingRef.current?.focus()
  }, [selectedListing])

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setLocation('')
    setSortBy('recent')
    setSelectedListing(null)
  }

  const hasFilters = Boolean(search.trim() || category || location)
  const listingCount = listings.length.toString().padStart(2, '0')

  if (showBuyerOrders) {
    return (
      <div className="marketplace" id="marketplace-top">
        <MarketplaceHeader
          onBackToLanding={onBackToLanding}
          onOpenFarmerDashboard={onOpenFarmerDashboard}
          onOpenBuyerOrders={() => setShowBuyerOrders(true)}
        />

        <main className="marketplace-main">
          <BuyerOrders
            onBack={() => setShowBuyerOrders(false)}
          />
        </main>
      </div>
    )
  }

  return (
    <div className="marketplace" id="marketplace-top">
      <MarketplaceHeader
        onBackToLanding={onBackToLanding}
        onOpenFarmerDashboard={onOpenFarmerDashboard}
        onOpenBuyerOrders={() => setShowBuyerOrders(true)}
      />

      <main className="marketplace-main">
        {loadingCrops && (
          <p role="status" style={{ textAlign: 'center', padding: '24px' }}>
            Loading crops from the database...
          </p>
        )}

        {cropLoadError && (
          <p role="alert" style={{ textAlign: 'center', padding: '24px', color: 'red' }}>
            {cropLoadError}
          </p>
        )}

        <section className="marketplace-intro" aria-labelledby="marketplace-title">
          <div className="marketplace-intro-copy">
            <span className="marketplace-eyebrow"><i /> THE HARVEST, OPEN TO MORE</span>
            <h1>Good produce.<br /><span>Clear possibilities.</span></h1>
            <p>
              Explore crops from farming communities across India. Compare quality,
              quantity and asking prices—all in one place.
            </p>

            <div className="marketplace-intro-meta">
              <span><strong>{listingCount}</strong> listings</span>
              <i aria-hidden="true" />
              <span>{locations.length} regions represented</span>
            </div>
          </div>

          <PriceContext listings={listings} />
        </section>

        <section className="marketplace-browser" aria-labelledby="browse-listings-title">
          <div className="marketplace-section-heading">
            <div>
              <span className="marketplace-eyebrow">FIND YOUR NEXT HARVEST</span>
              <h2 id="browse-listings-title">Browse the marketplace</h2>
              <p>Crop listings loaded from the AgriConnect database.</p>
            </div>

            <span className="marketplace-results-count" aria-live="polite">
              {filteredListings.length} {filteredListings.length === 1 ? 'listing' : 'listings'}
            </span>
          </div>

          <div className="marketplace-filter-panel">
            <label className="marketplace-search">
              <span className="visually-hidden">Search crops, categories, sellers or locations</span>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" />
              </svg>

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search crops, sellers or locations"
              />
            </label>

            <label className="marketplace-filter">
              <span>Category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="marketplace-filter">
              <span>Location</span>
              <select value={location} onChange={(event) => setLocation(event.target.value)}>
                <option value="">All locations</option>
                {locations.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="marketplace-filter marketplace-sort">
              <span>Sort by</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="recent">Recently listed</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="quantity-high">Quantity: high to low</option>
              </select>
            </label>
          </div>

          {selectedListing ? (
            <ListingDetails
              listing={selectedListing}
              onClose={() => setSelectedListing(null)}
              headingRef={detailsHeadingRef}
            />
          ) : loadingCrops ? (
            <div className="marketplace-empty-state" role="status">
              <span className="marketplace-empty-icon" aria-hidden="true">⌕</span>
              <h3>Loading available crops...</h3>
              <p>Please wait while we retrieve listings from the database.</p>
            </div>
          ) : filteredListings.length > 0 ? (
            <div className="marketplace-listings" aria-label="Available crop listings">
              {filteredListings.map((listing, index) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  featured={index === 0 && !hasFilters}
                  onViewDetails={setSelectedListing}
                />
              ))}
            </div>
          ) : (
            <div className="marketplace-empty-state" role="status">
              <span className="marketplace-empty-icon" aria-hidden="true">⌕</span>
              <span className="marketplace-eyebrow">NO MATCHES THIS TIME</span>
              <h3>Let’s widen the search.</h3>
              <p>
                Try another crop or location, or clear your filters to see every listing.
              </p>
              <button type="button" onClick={clearFilters}>
                Clear filters <span aria-hidden="true">↗</span>
              </button>
            </div>
          )}
        </section>

        <p className="marketplace-disclaimer">
          <span aria-hidden="true">✳</span>
          AgriConnect marketplace · Crop listings and bids use the backend database.
          Illustrative price comparisons are not live market data.
        </p>
      </main>
    </div>
  )
}