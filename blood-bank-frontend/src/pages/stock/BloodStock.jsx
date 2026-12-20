import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PageState from '../../components/PageState.jsx'
import { BLOOD_GROUPS, formatBloodGroup } from '../../constants.js'
import { stockService } from '../../services/stockService.js'

function BloodStock() {
  const location = useLocation()
  const [stock, setStock] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState(location.state?.notice || '')

  useEffect(() => {
    let active = true
    stockService.getAll()
      .then((result) => {
        if (active) setStock(result)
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

  const stockByGroup = new Map(stock.map((item) => [item.bloodGroup, item]))
  const totalUnits = stock.reduce((total, item) => total + item.unitsAvailable, 0)

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">INVENTORY</span>
          <h2>Blood stock</h2>
          <p>A clear view of available units by blood group.</p>
        </div>
        <div className="stock-total">
          <span>Total available</span>
          <strong>{totalUnits} <small>units</small></strong>
        </div>
      </div>

      {notice && (
        <div className="alert alert-success" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss message" onClick={() => setNotice('')} type="button">×</button>
        </div>
      )}
      <PageState error={error} loading={loading}>
        <div className="stock-grid">
          {BLOOD_GROUPS.map((group) => {
            const units = stockByGroup.get(group)?.unitsAvailable ?? 0
            const level = units === 0 ? 'empty' : units < 5 ? 'low' : 'healthy'
            return (
              <article className={`stock-card stock-${level}`} key={group}>
                <div className="stock-card-top">
                  <span className="blood-drop" aria-hidden="true" />
                  <span className={`stock-level level-${level}`}>
                    {level === 'empty' ? 'Out of stock' : level === 'low' ? 'Low stock' : 'Available'}
                  </span>
                </div>
                <h3>{formatBloodGroup(group)}</h3>
                <div className="stock-units">{units}<span> units</span></div>
                <div className="stock-card-footer">
                  <span>Current inventory</span>
                  <Link aria-label={`Update ${formatBloodGroup(group)} stock`} to={`/stock/${group}/edit`}>
                    Update <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </PageState>
    </>
  )
}

export default BloodStock
