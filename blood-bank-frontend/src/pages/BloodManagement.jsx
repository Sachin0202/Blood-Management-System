import { useEffect, useState } from 'react'
import FeedbackMessage from '../components/FeedbackMessage.jsx'
import { BLOOD_GROUPS, formatBloodGroup } from '../constants.js'
import { bloodStockApi } from '../services/api.js'

function BloodManagement() {
  const [stock, setStock] = useState([])
  const [bloodGroup, setBloodGroup] = useState('')
  const [unitsAvailable, setUnitsAvailable] = useState('0')
  const [editingGroup, setEditingGroup] = useState('')
  const [pendingDelete, setPendingDelete] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    bloodStockApi
      .getAll()
      .then((result) => {
        if (active) {
          setStock(result)
          setError('')
        }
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
  }, [refreshKey])

  function resetForm() {
    setEditingGroup('')
    setBloodGroup('')
    setUnitsAvailable('0')
    setError('')
    setMessage('')
  }

  async function submitForm(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (editingGroup) {
        await bloodStockApi.update(editingGroup, Number(unitsAvailable))
        setMessage('Blood stock updated successfully.')
      } else {
        await bloodStockApi.create({
          bloodGroup,
          unitsAvailable: Number(unitsAvailable),
        })
        setMessage('Blood stock entry created successfully.')
      }

      resetForm()
      setLoading(true)
      setRefreshKey((value) => value + 1)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  function startEditing(item) {
    setEditingGroup(item.bloodGroup)
    setBloodGroup(item.bloodGroup)
    setUnitsAvailable(String(item.unitsAvailable))
    setError('')
    setMessage('')
  }

  async function deleteStock() {
    if (!pendingDelete) return

    setError('')
    setMessage('')
    try {
      await bloodStockApi.remove(pendingDelete)
      setMessage('Blood stock entry deleted successfully.')
      if (editingGroup === pendingDelete) resetForm()
      setPendingDelete('')
      setLoading(true)
      setRefreshKey((value) => value + 1)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const totalUnits = stock.reduce((total, item) => total + item.unitsAvailable, 0)

  return (
    <section className="management-grid" aria-label="Blood stock management">
      <section className="panel form-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">{editingGroup ? `Editing ${formatBloodGroup(editingGroup)}` : 'New record'}</p>
            <h2>{editingGroup ? 'Update blood stock' : 'Add blood stock'}</h2>
          </div>
          <span className="panel-icon" aria-hidden="true">+</span>
        </div>

        <FeedbackMessage kind="error">{error}</FeedbackMessage>
        <FeedbackMessage kind="success">{message}</FeedbackMessage>

        <form className="record-form" onSubmit={submitForm}>
          <label>
            Blood group
            <select
              disabled={Boolean(editingGroup)}
              onChange={(event) => setBloodGroup(event.target.value)}
              required
              value={bloodGroup}
            >
              <option value="">Select group</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>{formatBloodGroup(group)}</option>
              ))}
            </select>
          </label>

          <label>
            Units available
            <input
              min="0"
              onChange={(event) => setUnitsAvailable(event.target.value)}
              required
              type="number"
              value={unitsAvailable}
            />
          </label>

          <div className="form-actions">
            <button className="button button-primary" disabled={saving} type="submit">
              {saving ? 'Saving…' : editingGroup ? 'Save changes' : 'Add stock'}
            </button>
            {editingGroup && (
              <button className="button button-secondary" onClick={resetForm} type="button">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="inventory-summary">
          <span className="summary-icon" aria-hidden="true">+</span>
          <div>
            <span>Total units in listed groups</span>
            <strong>{totalUnits}</strong>
          </div>
        </div>
      </section>

      <section className="panel list-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Inventory records</p>
            <h2>Available blood stock</h2>
          </div>
          <span className="record-count">{stock.length} groups</span>
        </div>

        <FeedbackMessage kind="error">{error}</FeedbackMessage>
        <FeedbackMessage kind="success">{message}</FeedbackMessage>

        {pendingDelete && (
          <div className="confirm-box" role="alert">
            <span>Delete the {formatBloodGroup(pendingDelete)} stock entry?</span>
            <button className="button button-danger" onClick={deleteStock} type="button">Delete</button>
            <button className="button button-secondary" onClick={() => setPendingDelete('')} type="button">
              Keep entry
            </button>
          </div>
        )}

        {loading ? (
          <p className="empty-state">Loading blood stock…</p>
        ) : stock.length === 0 ? (
          <p className="empty-state">No stock entries found. Add the first blood group using the form.</p>
        ) : (
          <div className="stock-grid">
            {stock.map((item) => (
              <article className="stock-card" key={item.id}>
                <div className="stock-card-top">
                  <span className="blood-badge">{formatBloodGroup(item.bloodGroup)}</span>
                  <span className="stock-units">{item.unitsAvailable} <small>units</small></span>
                </div>
                <p className="secondary-text">
                  Updated {item.updatedAt ? new Date(item.updatedAt).toLocaleString() : 'recently'}
                </p>
                <div className="row-actions">
                  <button className="text-button" onClick={() => startEditing(item)} type="button">
                    Edit units
                  </button>
                  <button
                    className="text-button text-button-danger"
                    onClick={() => setPendingDelete(item.bloodGroup)}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}

export default BloodManagement
