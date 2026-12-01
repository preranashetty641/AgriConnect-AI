import { useState } from 'react'
import { getOrders } from '../api.js'

function BuyerOrders({ onBack }) {
  const [email, setEmail] = useState('')
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  const loadOrders = async (buyerEmail) => {
    setLoading(true)
    setError('')
    setSearched(true)

    try {
      const data = await getOrders(buyerEmail)
      setOrders(data)
      setSubmittedEmail(buyerEmail)
    } catch (err) {
      setError(err.message || 'Could not load orders.')
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const trimmedEmail = email.trim()

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }

    loadOrders(trimmedEmail)
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date.replace(' ', 'T'))

    if (isNaN(parsedDate.getTime())) return date

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="buyer-orders-page">

      {/* HEADER */}

      <div className="buyer-orders-header">
        <div>
          <p className="section-kicker">PURCHASE HISTORY</p>
          <h1>My Orders</h1>
          <p>Track the crops you have purchased from farmers.</p>
        </div>

        {onBack && (
          <button
            onClick={onBack}
            className="buyer-orders-back"
          >
            ← Back to Marketplace
          </button>
        )}
      </div>

      {/* EMAIL SEARCH */}

      <form
        className="buyer-orders-search"
        onSubmit={handleSubmit}
      >
        <label htmlFor="buyer-orders-email">
          Enter your buyer email
        </label>

        <div className="buyer-orders-search-row">
          <input
            id="buyer-orders-email"
            type="email"
            placeholder="Enter the email used while placing your bid"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? 'Searching...' : 'Find My Orders'}
          </button>
        </div>

        <p>
          Use the same email address you entered while placing your bid.
        </p>
      </form>

      {/* LOADING */}

      {loading && (
        <div className="buyer-orders-message">
          Loading your orders...
        </div>
      )}

      {/* ERROR */}

      {!loading && error && (
        <div className="buyer-orders-message error">
          <p>{error}</p>

          {submittedEmail && (
            <button
              onClick={() => loadOrders(submittedEmail)}
            >
              Try again
            </button>
          )}
        </div>
      )}

      {/* EMPTY */}

      {!loading && !error && searched && orders.length === 0 && (
        <div className="buyer-orders-empty">
          <div className="buyer-orders-empty-icon">
            🧾
          </div>

          <h2>No orders found</h2>

          <p>
            No confirmed orders were found for this email.
            Orders appear here when a farmer accepts your bid.
          </p>
        </div>
      )}

      {/* ORDERS */}

      {!loading && !error && orders.length > 0 && (
        <div className="buyer-orders-list">

          <p className="buyer-orders-result-count">
            {orders.length} order{orders.length !== 1 ? 's' : ''} found
          </p>

          {orders.map((order) => (
            <article
              className="buyer-order-card"
              key={order.id}
            >

              <div className="buyer-order-top">

                <div>
                  <span className="buyer-order-label">
                    ORDER #{order.id}
                  </span>

                  <h2>{order.crop_name}</h2>
                </div>

                <span className="buyer-order-status">
                  {order.status}
                </span>

              </div>

              <div className="buyer-order-details">

                <div>
                  <span>Quantity</span>

                  <strong>
                    {order.quantity} {order.crop_unit}
                  </strong>
                </div>

                <div>
                  <span>Price per unit</span>

                  <strong>
                    ₹{Number(order.unit_price).toLocaleString('en-IN')}
                  </strong>
                </div>

                <div>
                  <span>Total amount</span>

                  <strong>
                    ₹{Number(order.total_price).toLocaleString('en-IN')}
                  </strong>
                </div>

                <div>
                  <span>Location</span>

                  <strong>
                    {order.crop_location || 'Not specified'}
                  </strong>
                </div>

                <div>
                  <span>Order date</span>

                  <strong>
                    {formatDate(order.created_at)}
                  </strong>
                </div>

              </div>

            </article>
          ))}

        </div>
      )}

    </div>
  )
}

export default BuyerOrders