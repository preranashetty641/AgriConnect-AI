
import { useState, useEffect } from 'react'
import './App.css'
import FarmerDashboard from './components/FarmerDashboard.jsx'
import Marketplace from './components/Marketplace.jsx'
import SmartSellAdvisor from './components/SmartSellAdvisor.jsx'

const farmerChallenges = [
  {
    challenge: 'Uncertain market prices',
    solution: 'Read local market signals before you sell',
  },
  {
    challenge: 'Too many middle layers',
    solution: 'Connect directly with buyers',
  },
  {
    challenge: 'A limited circle of buyers',
    solution: 'Put your harvest in a wider marketplace',
  },
  {
    challenge: 'Offers that are hard to compare',
    solution: 'Review transparent bids side by side',
  },
]

function HeroImageVisual() {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <figure className="hero-image-card">
      <div className="hero-art">
        {imageFailed ? (
          <div
            className="hero-landscape-fallback"
            role="img"
            aria-label="Illustration of rolling fields at sunrise"
          >
            <div className="sun" />
            <div className="hill hill-back" />
            <div className="hill hill-mid" />
            <div className="hill hill-front" />
            <div className="field-lines">
              <div className="field-line" />
              <div className="field-line" />
              <div className="field-line" />
              <div className="field-line" />
            </div>
          </div>
        ) : (
          <img
            className="hero-photo"
            src="https://images.unsplash.com/photo-1694011772133-dc4b3ff3f24f?auto=format&fit=crop&w=1200&q=85"
            alt="Rice fields and palm trees in Hampi, Karnataka"
            fetchPriority="high"
            onError={() => setImageFailed(true)}
          />
        )}
        <div className="hero-image-shade" aria-hidden="true" />
        <div className="art-label">
          <span aria-hidden="true">✳</span> BUILT AROUND FARMERS
        </div>

        <div className="floating-card bid-float">
          <div className="float-top">
            <span className="float-icon">↗</span>
            <span className="live-tag">SAMPLE BID</span>
          </div>
          <p className="float-label">An offer worth comparing</p>
          <h3>₹2,850 <small>/ quintal</small></h3>
          <p className="float-positive">Example price · Demo data</p>
        </div>

        <div className="floating-card insight-float">
          <span className="insight-icon">✦</span>
          <div>
            <p className="float-label">AI market insight · DEMO</p>
            <strong>See the market more clearly</strong>
          </div>
        </div>
      </div>
      <figcaption className="hero-photo-credit">
        <a
          href="https://unsplash.com/photos/a-man-walking-through-a-rice-field-next-to-palm-trees-SrKgSiAtRNE"
          target="_blank"
          rel="noreferrer"
        >
          Rice fields of Hampi, Karnataka · Photo by Chrysanthi Ha / Unsplash ↗
        </a>
      </figcaption>
    </figure>
  )
}

function App() {
  const [activeScreen, setActiveScreen] = useState('landing')
  const [hasOpenedFarmerPortal, setHasOpenedFarmerPortal] = useState(false)

  const [farmerListings, setFarmerListings] = useState(() =>
    JSON.parse(localStorage.getItem('agri-farmerListings') || '[]')
  )

  const [marketplaceSearch, setMarketplaceSearch] = useState('')

  const [demoBids, setDemoBids] = useState(() =>
    JSON.parse(localStorage.getItem('agri-demoBids') || '[]')
  )

  useEffect(() => {
    localStorage.setItem(
      'agri-farmerListings',
      JSON.stringify(farmerListings)
    )
  }, [farmerListings])

  useEffect(() => {
    localStorage.setItem(
      'agri-demoBids',
      JSON.stringify(demoBids)
    )
  }, [demoBids])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const openMarketplace = (search = '') => {
    setMarketplaceSearch(search)
    setActiveScreen('marketplace')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const [advisorInitialCrop, setAdvisorInitialCrop] = useState(null)

  const openFarmerDashboard = () => {
    setHasOpenedFarmerPortal(true)
    setActiveScreen('dashboard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openSmartSellAdvisor = (crop = null) => {
    setAdvisorInitialCrop(crop)
    setActiveScreen('advisor')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const recordDemoBid = (bid) => {
    const submittedBid = {
      ...bid,
      id: `demo-bid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      submittedAt: new Date().toISOString(),
      status: 'Pending',
    }

    setDemoBids((current) => [submittedBid, ...current])
  }

  // ADD OR UPDATE A FARMER LISTING IN THE SHARED MARKETPLACE STATE
  const syncFarmerCrop = (listing) => {
    setFarmerListings((current) => {
      const exists = current.some(
        crop => String(crop.id) === String(listing.id)
      )

      if (exists) {
        return current.map(crop =>
          String(crop.id) === String(listing.id)
            ? listing
            : crop
        )
      }

      return [listing, ...current]
    })
  }

  // REMOVE A DELETED FARMER LISTING FROM SHARED STATE
  const removeFarmerCrop = (cropId) => {
    setFarmerListings((current) =>
      current.filter(
        crop => String(crop.id) !== String(cropId)
      )
    )
  }

  return (
    <>
      <div className="app" hidden={activeScreen !== 'landing'}>
        <nav className="navbar">
          <a className="brand" href="#">
            <span className="brand-icon">✳</span>
            <span>AgriConnect<span className="brand-ai"> AI</span></span>
          </a>

          <div className="nav-links">
            <a href="#how-it-works">How it works</a>
            <a
              href="#marketplace"
              onClick={(event) => {
                event.preventDefault()
                openMarketplace()
              }}
            >
              Marketplace
            </a>
            <a href="#insights">Market insights</a>
          </div>

          <div className="nav-actions">
            <button className="login-btn" onClick={() => scrollTo('roles')}>
              Log in
            </button>
            <button className="nav-cta" onClick={() => scrollTo('roles')}>
              Get started <span>↗</span>
            </button>
          </div>
        </nav>

        <main>
          <section className="hero-section">
            <div className="hero-content">
              <div className="eyebrow">
                <span className="eyebrow-dot"></span>
                A FAIRER WAY TO BRING HARVESTS TO MARKET
              </div>

              <h1>
                <span className="hero-line">The hands that feed us</span>
                <span className="hero-line">
                  deserve a <span className="hero-accent">fairer market.</span>
                </span>
              </h1>

              <p className="hero-description">
                Connect with buyers, discover local market opportunities and take
                more control over the value of your harvest.
              </p>

              <div className="hero-buttons">
                <button className="primary-btn" onClick={() => scrollTo('roles')}>
                  Start selling <span>↗</span>
                </button>
                <button className="secondary-btn" onClick={() => openMarketplace()}>
                  Explore marketplace <span>→</span>
                </button>
              </div>

              <div className="hero-trust">
                <span className="trust-mark" aria-hidden="true">✳</span>
                <p>Designed for the people who grow our food</p>
              </div>
            </div>

            <div className="hero-visual">
              <HeroImageVisual />
            </div>
          </section>

          <section className="stats-strip">
            <div className="stat">
              <strong>Direct access</strong>
              <span>Connect with buyers, not extra layers</span>
            </div>
            <div className="stat">
              <strong>Transparent bids</strong>
              <span>Compare offers side by side</span>
            </div>
            <div className="stat">
              <strong>AI market signals</strong>
              <span>Make sense of changing trends</span>
            </div>
            <div className="stat">
              <strong>Farmer choice</strong>
              <span>Decide who and when to sell</span>
            </div>
          </section>

          <section className="farmer-story" aria-labelledby="farmer-story-title">
            <div className="story-intro">
              <span className="section-kicker">WHY AGRICONNECT EXISTS</span>
              <h2 id="farmer-story-title">
                A strong harvest shouldn’t end in an uncertain sale.
              </h2>
              <p>
                Bring buyers, bids and useful market signals into one farmer-first
                place.
              </p>
              <span className="story-signoff">
                <span aria-hidden="true">✳</span> Better choices start with better access.
              </span>
            </div>

            <div className="story-list" aria-label="How AgriConnect addresses farmer challenges">
              {farmerChallenges.map((item, index) => (
                <article className="story-row" key={item.challenge}>
                  <span className="story-number">{String(index + 1).padStart(2, '0')}</span>
                  <div className="story-challenge">
                    <span>THE CHALLENGE</span>
                    <h3>{item.challenge}</h3>
                  </div>
                  <span className="story-arrow" aria-hidden="true">→</span>
                  <div className="story-solution">
                    <span>WITH AGRICONNECT</span>
                    <h3>{item.solution}</h3>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="roles-section" id="roles">
            <div className="section-heading">
              <span className="section-kicker">YOUR JOURNEY STARTS HERE</span>
              <h2>One platform. <span>Two possibilities.</span></h2>
              <p>Whether you're growing or sourcing, there's a smarter way to trade.</p>
            </div>

            <div className="role-cards">
              <div className="role-card farmer-card">
                <div className="role-symbol">🌾</div>
                <span className="role-label">FOR FARMERS</span>
                <h3>Your harvest.<br />Your price.</h3>
                <p>
                  List your crops, receive competitive bids, compare offers
                  and choose who you sell to.
                </p>
                <button onClick={openFarmerDashboard}>
                  Enter farmer portal <span>↗</span>
                </button>
              </div>

              <div className="role-card buyer-card">
                <div className="role-symbol">🛒</div>
                <span className="role-label">FOR BUYERS</span>
                <h3>Source smarter.<br />Buy directly.</h3>
                <p>
                  Discover fresh produce, bid competitively and connect
                  directly with farming communities.
                </p>
                <button onClick={() => openMarketplace()}>
                  Explore produce <span>↗</span>
                </button>
              </div>
            </div>
          </section>

          <section className="market-section" id="marketplace">
            <div className="market-heading">
              <div>
                <span className="section-kicker">FRESH FROM THE FARM</span>
                <h2>Explore the <span>marketplace.</span></h2>
              </div>
              <button className="text-button" onClick={() => openMarketplace()}>
                View all produce <span>→</span>
              </button>
            </div>

            <div className="crop-grid">
              <div className="crop-card">
                <div className="crop-image crop-wheat">
                  <span className="crop-badge">Quality A</span>
                  <span className="crop-emoji">🌾</span>
                </div>
                <div className="crop-info">
                  <div className="crop-name-row">
                    <h3>Wheat</h3>
                    <span className="crop-location">📍 Shivamogga</span>
                  </div>
                  <p>Premium grade · 50 quintals</p>
                  <div className="crop-price-row">
                    <div><small>Starting price</small><strong>₹2,400 <small>/qtl</small></strong></div>
                    <button onClick={() => openMarketplace('Wheat')}>Find wheat ↗</button>
                  </div>
                </div>
              </div>

              <div className="crop-card">
                <div className="crop-image crop-rice">
                  <span className="crop-badge">Quality A</span>
                  <span className="crop-emoji">🌿</span>
                </div>
                <div className="crop-info">
                  <div className="crop-name-row">
                    <h3>Paddy</h3>
                    <span className="crop-location">📍 Mandya</span>
                  </div>
                  <p>Fresh harvest · 80 quintals</p>
                  <div className="crop-price-row">
                    <div><small>Starting price</small><strong>₹2,100 <small>/qtl</small></strong></div>
                    <button onClick={() => openMarketplace('Paddy')}>Find paddy ↗</button>
                  </div>
                </div>
              </div>

              <div className="crop-card">
                <div className="crop-image crop-tomato">
                  <span className="crop-badge">Quality A</span>
                  <span className="crop-emoji">🍅</span>
                </div>
                <div className="crop-info">
                  <div className="crop-name-row">
                    <h3>Tomatoes</h3>
                    <span className="crop-location">📍 Hassan</span>
                  </div>
                  <p>Farm fresh · 25 quintals</p>
                  <div className="crop-price-row">
                    <div><small>Starting price</small><strong>₹1,800 <small>/qtl</small></strong></div>
                    <button onClick={() => openMarketplace('Tomatoes')}>Find tomatoes ↗</button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="insights-section" id="insights">
            <div className="insights-content">
              <span className="section-kicker light-kicker">INTELLIGENCE THAT GROWS</span>
              <h2>Better decisions.<br /><span>Better harvest returns.</span></h2>
              <p>
                Make informed decisions with market trends, price comparisons
                and AI-powered agricultural advice.
              </p>
              <button className="insights-button" onClick={openSmartSellAdvisor}>
                Discover market intelligence <span>↗</span>
              </button>
            </div>
            <div className="insights-visual">
              <div className="chart-card">
                <div className="chart-top">
                  <div>
                    <small>MARKET OVERVIEW</small>
                    <h3>Wheat price trends</h3>
                  </div>
                  <span className="chart-period">7 days</span>
                </div>
                <div className="chart">
                  <div className="chart-grid">
                    <span>₹2,900</span>
                    <span>₹2,800</span>
                    <span>₹2,700</span>
                    <span>₹2,600</span>
                  </div>
                  <svg viewBox="0 0 440 180" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#C8A96B" stopOpacity="0.35"/>
                        <stop offset="100%" stopColor="#C8A96B" stopOpacity="0"/>
                      </linearGradient>
                    </defs>
                    <path d="M0 145 L55 120 L110 132 L165 90 L220 105 L275 65 L330 82 L385 40 L440 24 L440 180 L0 180 Z" fill="url(#chartFill)"/>
                    <path d="M0 145 L55 120 L110 132 L165 90 L220 105 L275 65 L330 82 L385 40 L440 24" fill="none" stroke="#C8A96B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="440" cy="24" r="6" fill="#C8A96B"/>
                  </svg>
                </div>
                <div className="chart-bottom">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>
                <div className="chart-insight">
                  <span>✦</span>
                  <p>Market prices show an upward trend. Compare buyer offers before selling.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="how-section" id="how-it-works">
            <div className="section-heading">
              <span className="section-kicker">SIMPLE. TRANSPARENT. DIRECT.</span>
              <h2>Trade in <span>three steps.</span></h2>
            </div>
            <div className="steps-grid">
              <div className="step">
                <span className="step-number">01</span>
                <div className="step-icon">🌱</div>
                <h3>List your produce</h3>
                <p>Farmers create a listing with crop details, quality, quantity and price.</p>
              </div>
              <div className="step">
                <span className="step-number">02</span>
                <div className="step-icon">🤝</div>
                <h3>Receive competitive bids</h3>
                <p>Buyers compete for produce. Farmers compare offers transparently.</p>
              </div>
              <div className="step">
                <span className="step-number">03</span>
                <div className="step-icon">💰</div>
                <h3>Choose & trade</h3>
                <p>Accept the right offer and move towards a direct transaction.</p>
              </div>
            </div>
          </section>

          <section className="final-cta">
            <div>
              <span className="section-kicker light-kicker">GROW WITH AGRICONNECT</span>
              <h2>Let's make every<br />harvest <span>worth more.</span></h2>
              <p>A fairer marketplace starts with a direct connection.</p>
            </div>
            <button onClick={() => scrollTo('roles')}>Join AgriConnect AI <span>↗</span></button>
          </section>
        </main>

        <footer className="footer">
          <a className="brand footer-brand" href="#">
            <span className="brand-icon">✳</span>
            <span>AgriConnect<span className="brand-ai"> AI</span></span>
          </a>
          <p>Grow. Connect. Earn.</p>
          <span className="footer-copy">© 2026 AgriConnect AI · Built for a better agricultural marketplace.</span>
        </footer>
      </div>

      {hasOpenedFarmerPortal && (
        <div className="dashboard-screen" hidden={activeScreen !== 'dashboard'}>
          <FarmerDashboard
            onBackToLanding={() => setActiveScreen('landing')}
            onOpenMarketplace={() => openMarketplace()}
            onOpenSmartSellAdvisor={openSmartSellAdvisor}
            onDemoCropAdded={syncFarmerCrop}
            onDemoCropDeleted={removeFarmerCrop}
          />
        </div>
      )}

      {activeScreen === 'marketplace' && (
        <Marketplace
          onBackToLanding={() => setActiveScreen('landing')}
          onOpenFarmerDashboard={openFarmerDashboard}
          farmerListings={farmerListings}
          initialSearch={marketplaceSearch}
          demoBids={demoBids}
          onSubmitDemoBid={recordDemoBid}
        />
      )}

      {activeScreen === 'advisor' && (
        <SmartSellAdvisor
          onBack={() => setActiveScreen('dashboard')}
          farmerListings={farmerListings}
          onOpenMarketplace={(search) => openMarketplace(search)}
          initialCrop={advisorInitialCrop?.name}
          initialQuantity={
            advisorInitialCrop?.quantityValue
              ? String(advisorInitialCrop.quantityValue)
              : undefined
          }
          initialQuantityUnit={advisorInitialCrop?.quantityUnit}
          initialAskingPrice={
            advisorInitialCrop?.expectedPrice
              ? String(advisorInitialCrop.expectedPrice)
              : undefined
          }
          initialGrade={advisorInitialCrop?.grade}
          initialLocation={advisorInitialCrop?.location}
        />
      )}
    </>
  )
}

export default App
