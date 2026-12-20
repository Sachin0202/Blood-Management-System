import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PageState from '../../components/PageState.jsx'
import { formatBloodGroup, formatDate } from '../../constants.js'
import { requestService } from '../../services/requestService.js'

function RequestList() {
  const location = useLocation()
  const [requests, setRequests] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState(location.state?.notice || '')

  useEffect(() => {
    let active = true
    requestService.getAll()
      .then((result) => {
        if (active) setRequests(result)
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

  const visibleRequests = useMemo(() => {
    const filtered = filter === 'ALL'
      ? requests
      : requests.filter((request) => request.status === filter)
    return [...filtered].sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate))
  }, [filter, requests])

  async function decideRequest(request, status) {
    const action = {
      APPROVED: 'approve',
      FULFILLED: 'fulfill',
      REJECTED: 'reject',
    }[status]
    const warning = status === 'FULFILLED'
      ? 'Fulfilling this request will deduct units from blood stock.'
      : status === 'APPROVED'
        ? 'This request will be marked as approved.'
        : 'This request will be marked as rejected.'
    const rejectionReason = status === 'REJECTED'
      ? window.prompt('Optional reason for rejection:', '')
      : undefined
    if (status === 'REJECTED' && rejectionReason === null) return
    if (!window.confirm(`Are you sure you want to ${action} request #${request.id}? ${warning}`)) return

    try {
      const updated = await requestService.updateStatus(request.id, status, rejectionReason)
      setRequests((current) => current.map((item) => item.id === updated.id ? updated : item))
      setNotice(`Request #${updated.id} marked ${status.toLowerCase()}.`)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">PATIENT CARE</span>
          <h2>Blood requests</h2>
          <p>Review incoming requests and keep each one moving.</p>
        </div>
        <Link className="button button-primary" to="/requests/new">
          <span aria-hidden="true">＋</span> New request
        </Link>
      </div>

      {notice && (
        <div className="alert alert-success" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss message" onClick={() => setNotice('')} type="button">×</button>
        </div>
      )}
      <section className="panel data-panel">
        <div className="table-toolbar">
          <div className="result-count">{visibleRequests.length} requests</div>
          <label className="filter-field">
            <span className="sr-only">Filter requests by status</span>
            <select onChange={(event) => setFilter(event.target.value)} value={filter}>
              <option value="ALL">All requests</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="FULFILLED">Fulfilled</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </label>
        </div>

        <PageState error={error} loading={loading}>
          {visibleRequests.length ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Requester</th>
                    <th>Blood group</th>
                    <th>Units</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRequests.map((request) => (
                    <tr key={request.id}>
                      <td>
                        <Link className="table-primary-link" to={`/requests/${request.id}`}>
                          {request.patientName}
                        </Link>
                        <small className="table-subtext">{request.hospitalName}</small>
                      </td>
                      <td><span className="blood-type">{formatBloodGroup(request.bloodGroup)}</span></td>
                      <td>{request.unitsRequired}</td>
                      <td>{formatDate(request.requestDate)}</td>
                      <td>
                        <span className={`status-pill status-${request.status?.toLowerCase()}`}>
                          {request.status}
                        </span>
                      </td>
                      <td>
                        {request.status === 'PENDING' ? (
                          <div className="row-actions">
                            <button
                              className="button button-small button-primary"
                              onClick={() => decideRequest(request, 'APPROVED')}
                              type="button"
                            >
                              Approve
                            </button>
                            <button
                              className="button button-small button-danger-quiet"
                              onClick={() => decideRequest(request, 'REJECTED')}
                              type="button"
                            >
                              Reject
                            </button>
                          </div>
                        ) : request.status === 'APPROVED' ? (
                          <div className="row-actions">
                            <button
                              className="button button-small button-primary"
                              onClick={() => decideRequest(request, 'FULFILLED')}
                              type="button"
                            >
                              Fulfill
                            </button>
                            <button
                              className="button button-small button-danger-quiet"
                              onClick={() => decideRequest(request, 'REJECTED')}
                              type="button"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <Link className="text-link" to={`/requests/${request.id}`}>Details →</Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">♡</span>
              <h3>{filter === 'ALL' ? 'No requests yet' : `No ${filter.toLowerCase()} requests`}</h3>
              <p>New requests will appear here for your team to review.</p>
            </div>
          )}
        </PageState>
      </section>
    </>
  )
}

export default RequestList
