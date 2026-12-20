import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardCard from '../components/DashboardCard.jsx'
import PageState from '../components/PageState.jsx'
import { formatBloodGroup, formatDate } from '../constants.js'
import { donorService } from '../services/donorService.js'
import { requestService } from '../services/requestService.js'
import { stockService } from '../services/stockService.js'

function Dashboard() {
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    Promise.all([
      donorService.getAll(),
      stockService.getAll(),
      requestService.getAll(),
    ])
      .then(([donors, stock, requests]) => {
        if (active) setSnapshot({ donors, stock, requests })
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const donors = snapshot?.donors || []
  const stock = snapshot?.stock || []
  const requests = snapshot?.requests || []
  const pendingRequests = requests.filter((request) => (
    request.status === 'PENDING' || request.status === 'APPROVED'
  ))
  const totalUnits = stock.reduce((total, item) => total + item.unitsAvailable, 0)
  const groupsInStock = stock.filter((item) => item.unitsAvailable > 0).length
  const recentRequests = [...requests]
    .sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate))
    .slice(0, 5)

  return (
    <PageState error={error} loading={loading}>
      <div className="page-heading dashboard-heading">
        <div>
          <span className="eyebrow">YOUR OVERVIEW</span>
          <h2>Good day, team <span aria-hidden="true">✦</span></h2>
          <p>Here’s what’s happening across your blood bank today.</p>
        </div>
        <div className="heading-actions">
          <Link className="button button-secondary" to="/requests/new">
            New request
          </Link>
          <Link className="button button-primary" to="/donors/new">
            <span aria-hidden="true">＋</span> Add donor
          </Link>
        </div>
      </div>

      <section className="metrics-grid" aria-label="Blood bank summary">
        <DashboardCard
          icon="↗"
          label="Registered donors"
          note="People ready to help"
          tone="red"
          value={donors.length}
        />
        <DashboardCard
          icon="◉"
          label="Units in stock"
          note="Across all blood groups"
          tone="blue"
          value={totalUnits}
        />
        <DashboardCard
          icon="◷"
          label="Open requests"
          note="Awaiting action"
          tone="amber"
          value={pendingRequests.length}
        />
        <DashboardCard
          icon="✚"
          label="Groups available"
          note="Blood groups with stock"
          tone="green"
          value={`${groupsInStock}/8`}
        />
      </section>

      <div className="dashboard-grid">
        <section className="panel inventory-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">LIVE INVENTORY</span>
              <h3>Blood stock</h3>
            </div>
            <Link className="text-link" to="/stock">View all <span aria-hidden="true">→</span></Link>
          </div>
          <div className="inventory-list">
            {stock.map((item) => {
              const maxUnits = Math.max(...stock.map((entry) => entry.unitsAvailable), 1)
              const percent = Math.max((item.unitsAvailable / maxUnits) * 100, item.unitsAvailable ? 5 : 0)
              return (
                <div className="inventory-row" key={item.bloodGroup}>
                  <span className="blood-type">{formatBloodGroup(item.bloodGroup)}</span>
                  <div className="inventory-track" aria-hidden="true">
                    <span style={{ width: `${percent}%` }} />
                  </div>
                  <strong>{item.unitsAvailable}</strong>
                </div>
              )
            })}
            {stock.length === 0 && <p className="empty-copy">No inventory records yet.</p>}
          </div>
        </section>

        <section className="panel requests-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">NEEDS ATTENTION</span>
              <h3>Recent requests</h3>
            </div>
            <Link className="text-link" to="/requests">See all <span aria-hidden="true">→</span></Link>
          </div>
          {recentRequests.length ? (
            <div className="request-preview-list">
              {recentRequests.map((request) => (
                <Link
                  className="request-preview"
                  key={request.id}
                  to={`/requests/${request.id}`}
                >
                  <span className="request-blood-badge">
                    {formatBloodGroup(request.bloodGroup)}
                  </span>
                  <span className="request-preview-main">
                    <strong>{request.patientName}</strong>
                    <small>{request.unitsRequired} units · {formatDate(request.requestDate)}</small>
                  </span>
                  <span className={`status-pill status-${request.status?.toLowerCase()}`}>
                    {request.status}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="empty-copy">No blood requests have been submitted.</p>
          )}
        </section>
      </div>

      <section className="help-banner">
        <div className="help-mark" aria-hidden="true">+</div>
        <div>
          <strong>Every unit has the potential to save a life.</strong>
          <p>Keep your donor information and inventory up to date.</p>
        </div>
        <Link className="button button-light" to="/donors">Manage donors <span aria-hidden="true">→</span></Link>
      </section>
    </PageState>
  )
}

export default Dashboard
