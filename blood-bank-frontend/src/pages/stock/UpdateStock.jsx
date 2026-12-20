import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PageState from '../../components/PageState.jsx'
import { formatBloodGroup } from '../../constants.js'
import { stockService } from '../../services/stockService.js'

function UpdateStock() {
  const { bloodGroup } = useParams()
  const navigate = useNavigate()
  const [units, setUnits] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    stockService.getByGroup(bloodGroup)
      .then((item) => {
        if (active) setUnits(String(item.unitsAvailable))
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
  }, [bloodGroup])

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await stockService.update(bloodGroup, Number(units))
      navigate('/stock', { state: { notice: 'Blood stock updated.' } })
    } catch (requestError) {
      setError(requestError.message)
      setSubmitting(false)
    }
  }

  return (
    <PageState error={error && loading ? error : ''} loading={loading}>
      <div className="page-heading">
        <div>
          <span className="eyebrow">INVENTORY</span>
          <h2>Update {formatBloodGroup(bloodGroup)}</h2>
          <p>Set the current number of available units.</p>
        </div>
        <Link className="button button-secondary" to="/stock">Back to stock</Link>
      </div>

      <form className="panel stock-update-panel" onSubmit={handleSubmit}>
        <div className="stock-update-intro">
          <span className="blood-drop large" aria-hidden="true" />
          <div>
            <span className="eyebrow">CURRENT BLOOD GROUP</span>
            <h3>{formatBloodGroup(bloodGroup)}</h3>
          </div>
        </div>
        <label className="field stock-units-field">
          <span>Units available</span>
          <input
            min="0"
            onChange={(event) => setUnits(event.target.value)}
            required
            type="number"
            value={units}
          />
          <small>Enter zero if this blood group is currently unavailable.</small>
        </label>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <div className="form-actions">
          <button className="button button-primary" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save stock'}
          </button>
        </div>
      </form>
    </PageState>
  )
}

export default UpdateStock
