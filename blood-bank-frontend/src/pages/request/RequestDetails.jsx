import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageState from '../../components/PageState.jsx'
import { formatBloodGroup, formatDate } from '../../constants.js'
import { requestService } from '../../services/requestService.js'

function formatTimestamp(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function RequestDetails() {
  const { id } = useParams()
  const [request, setRequest] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    requestService.getAll()
      .then((requests) => {
        const found = requests.find((entry) => String(entry.id) === id)
        if (!found) throw new Error(`Request #${id} was not found.`)
        if (active) setRequest(found)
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
  }, [id])

  return (
    <PageState error={error} loading={loading}>
      {request && (
        <>
          <div className="page-heading">
            <div>
              <span className="eyebrow">REQUEST DETAILS</span>
              <h2>Request #{request.id}</h2>
              <p>Submitted {formatTimestamp(request.requestDate)}</p>
            </div>
            <Link className="button button-secondary" to="/requests">Back to requests</Link>
          </div>

          <section className="detail-grid">
            <article className="panel detail-main">
              <div className="detail-blood-type">
                <span className="blood-drop large" aria-hidden="true" />
                <div>
                  <span className="eyebrow">REQUESTED BLOOD GROUP</span>
                  <h3>{formatBloodGroup(request.bloodGroup)}</h3>
                </div>
              </div>
              <div className="detail-units">
                <strong>{request.unitsRequired}</strong>
                <span>units requested</span>
              </div>
              <div className="detail-line">
                <span>Request status</span>
                <span className={`status-pill status-${request.status?.toLowerCase()}`}>
                  {request.status}
                </span>
              </div>
            </article>

            <article className="panel detail-contact">
              <span className="eyebrow">CONTACT INFORMATION</span>
              <h3>{request.patientName}</h3>
              <dl className="detail-list">
                <div><dt>Hospital</dt><dd>{request.hospitalName}</dd></div>
                <div><dt>Received</dt><dd>{formatDate(request.requestDate)}</dd></div>
                {request.rejectionReason && <div><dt>Rejection reason</dt><dd>{request.rejectionReason}</dd></div>}
              </dl>
            </article>
          </section>
        </>
      )}
    </PageState>
  )
}

export default RequestDetails
