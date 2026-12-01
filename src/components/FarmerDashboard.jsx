
import { useState, useEffect } from 'react'
import {
  farmerDashboardDemo,
  farmerDashboardNavigation,
} from '../data/farmerDashboardDemo.js'
import {
  getCrops,
  saveCrop,
  updateCrop,
  deleteCrop,
  getBids,
  updateBid,
  getOrders,
} from '../api.js'
import CropListingForm from './CropListingForm.jsx'
import MarketPriceInsights from './MarketPriceInsights.jsx'
import CropRecommendation from './CropRecommendation.jsx'

const categoryIcons = {
  Cereals: '🌾',
  Pulses: '🫘',
  Vegetables: '🥬',
  Fruits: '🍎',
  Spices: '🌶️',
  Other: '🌱',
}

function mapBackendCrop(crop) {
  return {
    id: crop.id,
    isDatabase: true,
    name: crop.name,
    category: crop.category || 'Other',
    icon: categoryIcons[crop.category] || '🌱',
    quantityValue: Number(crop.quantity || 0),
    quantityUnit: crop.unit || 'kg',
    quantity: `${Number(crop.quantity || 0).toLocaleString('en-IN')} ${crop.unit || 'kg'}`,
    expectedPrice: Number(crop.price || 0),
    priceLabel: `₹${Number(crop.price || 0).toLocaleString('en-IN')}/${crop.unit || 'kg'}`,
    location: crop.location || '',
    description: crop.description || '',
    harvestDate: crop.harvest_date || '',
    availableUntil: crop.available_until || '',
    grade: crop.quality || '',
    status: 'Active',
    bids: 0,
    imageUrl: null,
  }
}

function DashboardSidebar({ activeSection, onSelect, onBackToLanding }) {
  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <span>🌱</span>
        <h2>AgriConnect</h2>
      </div>

      <nav>
        {farmerDashboardNavigation.map(item => (
          <button
            key={item.id}
            className={activeSection === item.id ? 'active' : ''}
            onClick={() => onSelect(item.id)}
          >
            {item.icon && <span>{item.icon}</span>}
            {item.label}
          </button>
        ))}
      </nav>

      <button className="sidebar-back" onClick={onBackToLanding}>
        ← Back to home
      </button>
    </aside>
  )
}

function DashboardHeader({ activeLabel, onNotify, unreadCount }) {
  return (
    <header className="dashboard-header">
      <div>
        <h1>{activeLabel}</h1>
        <p>Manage your farm and your listings</p>
      </div>

      <button
        onClick={onNotify}
        title="Notifications"
        style={{ position: 'relative' }}
      >
        🔔
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-8px',
              right: '-8px',
              background: '#e53935',
              color: 'white',
              borderRadius: '50%',
              minWidth: '20px',
              height: '20px',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {unreadCount}
          </span>
        )}
      </button>
    </header>
  )
}

function DemoNotice({ message, onDismiss }) {
  if (!message) return null

  return (
    <div className="demo-notice">
      <p>{message}</p>
      <button onClick={onDismiss}>✕</button>
    </div>
  )
}

function CropActions({ crop, onEdit, onDelete }) {
  if (!crop.isDatabase) {
    return (
      <p style={{ fontSize: '13px', opacity: 0.7 }}>
        Sample listing
      </p>
    )
  }

  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      <button onClick={() => onEdit(crop)}>
        ✏️ Edit
      </button>

      <button onClick={() => onDelete(crop.id)}>
        🗑️ Delete
      </button>
    </div>
  )
}

function DashboardOverview({
  crops,
  metrics,
  onNavigate,
  onAddCrop,
  onEditCrop,
  onDeleteCrop,
  notice,
  onDismiss,
}) {
  return (
    <section className="dashboard-overview">
      <DemoNotice message={notice} onDismiss={onDismiss} />

      <div className="overview-welcome">
        <h2>Welcome to your farm dashboard 🌱</h2>
        <p>Track your crops, listings and marketplace activity.</p>
        <button onClick={onAddCrop}>+ Add a crop</button>
      </div>

      <div className="dashboard-metrics">
        {metrics.map((metric, index) => (
          <div className="metric-card" key={index}>
            <p>{metric.label}</p>
            <h2>{metric.value}</h2>
          </div>
        ))}
      </div>

      <div className="dashboard-section-heading">
        <h2>Your crop listings</h2>
        <button onClick={onAddCrop}>+ Add crop</button>
      </div>

      {crops.length === 0 ? (
        <p>No crop listings yet. Add your first crop!</p>
      ) : (
        <div className="dashboard-crop-list">
          {crops.map((crop, index) => (
            <article
              className="dashboard-crop-card"
              key={crop.id ?? index}
            >
              {crop.imageUrl ? (
                <img src={crop.imageUrl} alt={crop.name} />
              ) : (
                <div className="crop-placeholder">
                  {crop.icon ?? '🌱'}
                </div>
              )}

              <div className="crop-card-details">
                <h3>{crop.name}</h3>
                <p>{crop.quantity}</p>
                <p>{crop.location}</p>
                <p>{crop.priceLabel || 'Price not specified'}</p>

                <button
                  className="crop-advisor-mini-btn"
                  onClick={() => onNavigate('advisor', crop)}
                >
                  ✦ Smart Sell Advisor
                </button>

                <CropActions
                  crop={crop}
                  onEdit={onEditCrop}
                  onDelete={onDeleteCrop}
                />
              </div>

              <span className="crop-status">
                {crop.status || 'Active'}
              </span>
            </article>
          ))}
        </div>
      )}

      <div className="dashboard-shortcuts">
        <button onClick={() => onNavigate('marketplace')}>
          🛒 Open marketplace
        </button>
        <button onClick={() => onNavigate('advisor')}>
          📊 Smart Sell Advisor
        </button>
      </div>
    </section>
  )
}

// REAL DATABASE BIDS

function MyBidsSection() {
  const [bids, setBids] = useState([])
  const [loadingBids, setLoadingBids] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  async function loadBids() {
    try {
      setError('')
      const result = await getBids()
      setBids(result)
    } catch (err) {
      setError(err.message || 'Could not load bids.')
    } finally {
      setLoadingBids(false)
    }
  }

  useEffect(() => {
    loadBids()
  }, [])

  async function handleBidAction(bidId, status) {
    try {
      setUpdatingId(bidId)
      setError('')

      const updatedBid = await updateBid(bidId, status)

      setBids(current =>
        current.map(bid =>
          bid.id === updatedBid.id ? updatedBid : bid
        )
      )
    } catch (err) {
      setError(err.message || 'Could not update bid.')
    } finally {
      setUpdatingId(null)
    }
  }

  if (loadingBids) {
    return (
      <section className="dashboard-section-preview">
        <h2>💰 Buyer bids on your crops</h2>
        <p>Loading bids from database...</p>
      </section>
    )
  }

  return (
    <section className="dashboard-section-preview">
      <h2>💰 Buyer bids on your crops</h2>
      <p>Offers received from buyers on your crop listings.</p>

      {error && (
        <div className="demo-notice">
          <p>{error}</p>
          <button onClick={loadBids}>Retry</button>
        </div>
      )}

      {bids.length === 0 ? (
        <p>No buyer bids have been received yet.</p>
      ) : (
        <div className="dashboard-crop-list">
          {bids.map(bid => (
            <article
              className="dashboard-crop-card"
              key={bid.id}
            >
              <div className="crop-placeholder">🌾</div>

              <div className="crop-card-details">
                <h3>{bid.crop_name}</h3>

                <p>Buyer: {bid.buyer_name}</p>

                <p>Email: {bid.buyer_email}</p>

                <p>
                  Quantity: {Number(bid.quantity).toLocaleString('en-IN')} {bid.crop_unit}
                </p>

                <p>
                  Buyer's offer: ₹{Number(bid.offered_price).toLocaleString('en-IN')} / {bid.crop_unit}
                </p>

                <p>
                  Your listing price: ₹{Number(bid.crop_listing_price).toLocaleString('en-IN')} / {bid.crop_unit}
                </p>

                <p>
                  Location: {bid.crop_location || 'Not specified'}
                </p>

                <p>Date: {bid.created_at}</p>

                {bid.message && (
                  <p>Message: {bid.message}</p>
                )}

                {bid.status === 'Pending' ? (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      disabled={updatingId === bid.id}
                      onClick={() => handleBidAction(bid.id, 'Accepted')}
                    >
                      {updatingId === bid.id ? 'Updating...' : 'Accept'}
                    </button>

                    <button
                      disabled={updatingId === bid.id}
                      onClick={() => handleBidAction(bid.id, 'Rejected')}
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <p>Bid {bid.status.toLowerCase()}</p>
                )}
              </div>

              <span className="crop-status">
                {bid.status}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

// REAL DATABASE ORDERS

function TransactionsSection() {
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [error, setError] = useState('')

  async function loadOrders() {
    try {
      setError('')
      const result = await getOrders()
      setOrders(result)
    } catch (err) {
      setError(err.message || 'Could not load orders.')
    } finally {
      setLoadingOrders(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  if (loadingOrders) {
    return (
      <section className="dashboard-section-preview">
        <h2>📋 Orders & Transactions</h2>
        <p>Loading orders from database...</p>
      </section>
    )
  }

  return (
    <section className="dashboard-section-preview">
      <h2>📋 Orders & Transactions</h2>
      <p>Real orders created when you accept buyer bids.</p>

      {error && (
        <div className="demo-notice">
          <p>{error}</p>
          <button onClick={loadOrders}>Retry</button>
        </div>
      )}

      {!error && orders.length === 0 ? (
        <div className="dashboard-section-preview">
          <div className="crop-placeholder">🧾</div>
          <h3>No orders yet</h3>
          <p>
            Orders will appear here when you accept a buyer's bid.
          </p>
        </div>
      ) : (
        <div className="dashboard-crop-list">
          {orders.map(order => (
            <article
              className="dashboard-crop-card"
              key={order.id}
            >
              <div className="crop-placeholder">🧾</div>

              <div className="crop-card-details">
                <h3>{order.crop_name || 'Crop order'}</h3>

                <p>
                  <strong>Order ID:</strong> #{order.id}
                </p>

                <p>
                  <strong>Buyer:</strong> {order.buyer_name}
                </p>

                <p>
                  <strong>Buyer email:</strong> {order.buyer_email}
                </p>

                <p>
                  <strong>Quantity:</strong>{' '}
                  {Number(order.quantity).toLocaleString('en-IN')} {order.crop_unit || 'units'}
                </p>

                <p>
                  <strong>Price per unit:</strong>{' '}
                  ₹{Number(order.unit_price).toLocaleString('en-IN')}
                </p>

                <p>
                  <strong>Total amount:</strong>{' '}
                  ₹{Number(order.total_price).toLocaleString('en-IN')}
                </p>

                {order.crop_location && (
                  <p>
                    <strong>Location:</strong> {order.crop_location}
                  </p>
                )}

                <p>
                  <strong>Date:</strong> {order.created_at}
                </p>
              </div>

              <span className="crop-status">
                {order.status || 'Confirmed'}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function SectionPreview({
  section,
  onReturnToOverview,
  onNavigate,
  crops,
  onDeleteCrop,
  onEditCrop,
}) {
  const label = section?.label?.toLowerCase()
  const isMyCrops = label === 'my crops'
  const isMyBids = label === 'my bids'
  const isTransactions = label === 'transactions'

  return (
    <section className="dashboard-section-preview">
      <h2>{section?.label || 'Dashboard'}</h2>

      {isMyCrops ? (
        <>
          <p>Manage your crop listings.</p>

          {crops.length === 0 ? (
            <p>You haven't listed any crops yet.</p>
          ) : (
            <div className="dashboard-crop-list">
              {crops.map(crop => (
                <article
                  className="dashboard-crop-card"
                  key={crop.id}
                >
                  {crop.imageUrl ? (
                    <img src={crop.imageUrl} alt={crop.name} />
                  ) : (
                    <div className="crop-placeholder">
                      {crop.icon || '🌱'}
                    </div>
                  )}

                  <div className="crop-card-details">
                    <h3>{crop.name}</h3>
                    <p>Quantity: {crop.quantity}</p>
                    <p>Location: {crop.location}</p>
                    <p>Price: {crop.priceLabel || 'Not specified'}</p>

                    <button
                      onClick={() => onNavigate('advisor', crop)}
                    >
                      ✦ Advisor
                    </button>

                    <CropActions
                      crop={crop}
                      onEdit={onEditCrop}
                      onDelete={onDeleteCrop}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : isMyBids ? (
        <MyBidsSection />
      ) : isTransactions ? (
        <TransactionsSection />
      ) : section?.id === 'market-insights' ? (
        <MarketPriceInsights />
      ) : section?.id === 'crop-recommendation' ? (
        <CropRecommendation />
      ) : (
        <p>This section is part of the AgriConnect demo.</p>
      )}

      <button onClick={onReturnToOverview}>
        ← Back to overview
      </button>
    </section>
  )
}

export default function FarmerDashboard({
  onBackToLanding,
  onOpenMarketplace,
  onOpenSmartSellAdvisor,
  onDemoCropAdded,
  onDemoCropDeleted,
}) {
  const [activeSection, setActiveSection] = useState('overview')
  const [view, setView] = useState('dashboard')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [editingCrop, setEditingCrop] = useState(null)

  const [cropListings, setCropListings] = useState(() =>
    JSON.parse(localStorage.getItem('agri-dashboardCrops') || 'null') ||
    farmerDashboardDemo.crops
  )

  const [notifications, setNotifications] = useState(() =>
    JSON.parse(localStorage.getItem('agri-notifications') || 'null') || [
      {
        id: 1,
        title: 'New buyer bid',
        message: 'Green Basket Traders offered ₹28 for your Tomato.',
        time: '30 Nov 2026',
        read: false,
      },
      {
        id: 2,
        title: 'Crop listing added',
        message: 'Your Rice listing is available in the demo marketplace.',
        time: '29 Nov 2026',
        read: false,
      },
    ]
  )

  const [notificationOpen, setNotificationOpen] = useState(false)

  // Load database listings and migrate older custom local listings.
  useEffect(() => {
    async function loadCrops() {
      try {
        const backendCrops = await getCrops()
        const databaseCrops = backendCrops.map(mapBackendCrop)

        const demoIds = farmerDashboardDemo.crops.map(
          crop => String(crop.id)
        )

        const savedLocalCrops = JSON.parse(
          localStorage.getItem('agri-dashboardCrops') || 'null'
        ) || []

        const cropKey = crop => [
          crop.name || crop.cropName || '',
          crop.category || '',
          Number(crop.quantityValue ?? crop.quantity ?? 0),
          crop.quantityUnit || crop.unit || 'kg',
          Number(crop.expectedPrice ?? crop.price ?? 0),
          crop.location || '',
        ].map(value => String(value).trim().toLowerCase()).join('|')

        const existingKeys = new Set(backendCrops.map(cropKey))

        const oldCustomCrops = savedLocalCrops.filter(
          crop => !demoIds.includes(String(crop.id)) && !crop.isDatabase
        )

        const migratedCrops = []

        for (const crop of oldCustomCrops) {
          const key = cropKey(crop)

          if (existingKeys.has(key)) continue

          try {
            const result = await saveCrop({
              name: crop.name || crop.cropName,
              category: crop.category || 'Other',
              quantity: Number(crop.quantityValue ?? crop.quantity ?? 0),
              unit: crop.quantityUnit || crop.unit || 'kg',
              price: Number(crop.expectedPrice ?? crop.price ?? 0),
              location: crop.location || '',
              description: crop.description || '',
              harvest_date: crop.harvestDate || '',
              available_until: crop.availableUntil || '',
              quality: crop.grade || '',
            })

            const newCrop = mapBackendCrop(result)
            migratedCrops.push(newCrop)
            existingKeys.add(key)
          } catch (error) {
            console.error('Crop migration failed:', crop.name, error)
          }
        }

        const finalCrops = [
          ...migratedCrops,
          ...databaseCrops,
          ...farmerDashboardDemo.crops,
        ]

        setCropListings(finalCrops)

        localStorage.setItem(
          'agri-dashboardCrops',
          JSON.stringify(finalCrops)
        )

        const customCrops = [
          ...migratedCrops,
          ...databaseCrops,
        ]

        customCrops.forEach(crop => {
          onDemoCropAdded?.(crop)
        })

        if (migratedCrops.length > 0) {
          setNotice(
            `${migratedCrops.length} previous crop listing(s) transferred to the database!`
          )
        }
      } catch (error) {
        console.error('Database loading failed:', error)
        setNotice(
          'Could not connect to backend. Make sure Flask is running.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadCrops()
  }, [])

  useEffect(() => {
    if (!loading) {
      localStorage.setItem(
        'agri-dashboardCrops',
        JSON.stringify(cropListings)
      )
    }
  }, [cropListings, loading])

  useEffect(() => {
    localStorage.setItem(
      'agri-notifications',
      JSON.stringify(notifications)
    )
  }, [notifications])

  const currentSection =
    farmerDashboardNavigation.find(
      item => item.id === activeSection
    ) || farmerDashboardNavigation[0]

  const unreadCount = notifications.filter(
    item => !item.read
  ).length

  const selectSection = (section, crop = null) => {
    if (section === 'marketplace') {
      onOpenMarketplace()
      return
    }

    if (section === 'advisor') {
      onOpenSmartSellAdvisor(crop)
      return
    }

    setActiveSection(section)
    setView('dashboard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openCropForm = () => {
    setEditingCrop(null)
    setView('add-crop')
    setNotice('')
  }

  const openEditCropForm = crop => {
    if (!crop.isDatabase) {
      setNotice('Only saved database listings can be edited.')
      return
    }

    setEditingCrop(crop)
    setView('edit-crop')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelCropForm = () => {
    setEditingCrop(null)
    setView('dashboard')
    setActiveSection('overview')
  }

  // Save new crop listing to database
  const addCropListing = async draft => {
    try {
      const result = await saveCrop({
        name: draft.cropName,
        category: draft.category,
        quantity: Number(draft.quantity),
        unit: draft.quantityUnit,
        price: Number(draft.expectedPrice),
        location: draft.location,
        description: draft.description,
        harvest_date: draft.harvestDate || '',
        available_until: draft.availableUntil || '',
        quality: draft.quality || '',
      })

      const listing = mapBackendCrop(result)

      setCropListings(current => [listing, ...current])
      onDemoCropAdded?.(listing)

      setView('dashboard')
      setActiveSection('overview')
      setNotice(`${listing.name} saved successfully to the database!`)
    } catch (error) {
      setNotice(`Save failed: ${error.message}`)
    }
  }

  // Update existing crop listing in database
  const editCropListing = async draft => {
    if (!editingCrop) return

    try {
      const result = await updateCrop(editingCrop.id, {
        name: draft.cropName,
        category: draft.category,
        quantity: Number(draft.quantity),
        unit: draft.quantityUnit,
        price: Number(draft.expectedPrice),
        location: draft.location,
        description: draft.description,
        harvest_date: draft.harvestDate || '',
        available_until: draft.availableUntil || '',
        quality: draft.quality || '',
      })

      const updatedListing = mapBackendCrop(result)

      setCropListings(current =>
        current.map(crop =>
          String(crop.id) === String(updatedListing.id)
            ? updatedListing
            : crop
        )
      )

      onDemoCropAdded?.(updatedListing)

      setEditingCrop(null)
      setView('dashboard')
      setActiveSection('overview')
      setNotice(`${updatedListing.name} updated successfully!`)
    } catch (error) {
      setNotice(`Update failed: ${error.message}`)
    }
  }

  // Delete database crop and remove from marketplace sync
  const deleteCropListing = async cropId => {
    const cropToDelete = cropListings.find(
      crop => String(crop.id) === String(cropId)
    )

    if (!cropToDelete?.isDatabase) {
      setNotice('Sample listings cannot be deleted from the database.')
      return
    }

    if (!window.confirm('Are you sure you want to delete this crop listing?')) {
      return
    }

    try {
      await deleteCrop(cropId)

      setCropListings(current =>
        current.filter(crop => String(crop.id) !== String(cropId))
      )

      onDemoCropDeleted?.(cropId)

      setNotice('Crop deleted successfully from the database.')
    } catch (error) {
      setNotice(`Delete failed: ${error.message}`)
    }
  }

  const metrics = farmerDashboardDemo.metrics.map(metric =>
    metric.label === 'Active listings'
      ? {
          ...metric,
          value: String(
            cropListings.filter(
              crop => crop.status === 'Active'
            ).length
          ).padStart(2, '0'),
        }
      : metric
  )

  const editFormValues = editingCrop
    ? {
        cropName: editingCrop.name || '',
        category: editingCrop.category || '',
        quantity: String(editingCrop.quantityValue ?? ''),
        quantityUnit: editingCrop.quantityUnit || 'kg',
        expectedPrice: String(editingCrop.expectedPrice ?? ''),
        location: editingCrop.location || '',
        harvestDate: editingCrop.harvestDate || '',
        availableUntil: editingCrop.availableUntil || '',
        quality: editingCrop.grade || '',
        description: editingCrop.description || '',
      }
    : undefined

  return (
    <div className="farmer-dashboard">
      <DashboardSidebar
        activeSection={activeSection}
        onSelect={selectSection}
        onBackToLanding={onBackToLanding}
      />

      <main className="dashboard-main">
        <DashboardHeader
          activeLabel={
            view === 'add-crop'
              ? 'Add a crop'
              : view === 'edit-crop'
                ? 'Edit crop listing'
                : currentSection.label
          }
          onNotify={() => setNotificationOpen(current => !current)}
          unreadCount={unreadCount}
        />

        {notificationOpen && (
          <div
            style={{
              position: 'fixed',
              top: '80px',
              right: '24px',
              background: 'white',
              color: '#243b2b',
              padding: '20px',
              borderRadius: '16px',
              zIndex: 9999,
            }}
          >
            <h3>Notifications</h3>

            {notifications.map(item => (
              <div key={item.id}>
                <strong>{item.title}</strong>
                <p>{item.message}</p>
              </div>
            ))}

            <button
              onClick={() =>
                setNotifications(current =>
                  current.map(item => ({
                    ...item,
                    read: true,
                  }))
                )
              }
            >
              Mark read
            </button>

            <button onClick={() => setNotificationOpen(false)}>
              Close
            </button>
          </div>
        )}

        <div className="dashboard-content">
          {loading ? (
            <p>Loading crops from database...</p>
          ) : view === 'add-crop' || view === 'edit-crop' ? (
            <CropListingForm
              key={view === 'edit-crop' ? editingCrop?.id : 'new-crop'}
              onCancel={cancelCropForm}
              onSubmit={view === 'edit-crop' ? editCropListing : addCropListing}
              initialValues={editFormValues}
              isEditing={view === 'edit-crop'}
            />
          ) : activeSection === 'overview' ? (
            <DashboardOverview
              crops={cropListings}
              metrics={metrics}
              onNavigate={selectSection}
              onAddCrop={openCropForm}
              onEditCrop={openEditCropForm}
              onDeleteCrop={deleteCropListing}
              notice={notice}
              onDismiss={() => setNotice('')}
            />
          ) : (
            <>
              <DemoNotice
                message={notice}
                onDismiss={() => setNotice('')}
              />

              <SectionPreview
                section={currentSection}
                crops={cropListings}
                onReturnToOverview={() => selectSection('overview')}
                onNavigate={selectSection}
                onDeleteCrop={deleteCropListing}
                onEditCrop={openEditCropForm}
              />
            </>
          )}
        </div>
      </main>
    </div>
  )
}
