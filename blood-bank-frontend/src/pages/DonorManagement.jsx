import { useEffect, useState } from 'react'
import FeedbackMessage from '../components/FeedbackMessage.jsx'
import { BLOOD_GROUPS, formatBloodGroup, formatDate } from '../constants.js'
import { donorApi } from '../services/api.js'

const EMPTY_DONOR = {
  name: '',
  age: '',
  gender: '',
  bloodGroup: '',
  phone: '',
  address: '',
  lastDonationDate: '',
}

function DonorManagement() {
  const [donors, setDonors] = useState([])
  const [bloodGroupFilter, setBloodGroupFilter] = useState('')
  const [form, setForm] = useState(EMPTY_DONOR)
  const [editingId, setEditingId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    donorApi
      .getAll(bloodGroupFilter)
      .then((result) => {
        if (active) {
          setDonors(result)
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
  }, [bloodGroupFilter, refreshKey])

  function updateForm(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setMessage('')
  }

  function startEditing(donor) {
    setEditingId(donor.id)
    setForm({
      name: donor.name,
      age: String(donor.age),
      gender: donor.gender,
      bloodGroup: donor.bloodGroup,
      phone: donor.phone,
      address: donor.address || '',
      lastDonationDate: donor.lastDonationDate || '',
    })
    setMessage('')
    setError('')
  }

  function cancelEditing() {
    setEditingId(null)
    setForm(EMPTY_DONOR)
    setError('')
    setMessage('')
  }

  async function submitForm(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    const donor = {
      ...form,
      age: Number(form.age),
      lastDonationDate: form.lastDonationDate || null,
    }

    try {
      if (editingId === null) {
        await donorApi.create(donor)
        setMessage('Donor created successfully.')
      } else {
        await donorApi.update(editingId, donor)
        setMessage('Donor updated successfully.')
      }

      setEditingId(null)
      setForm(EMPTY_DONOR)
      setLoading(true)
      setRefreshKey((value) => value + 1)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteDonor() {
    if (!pendingDelete) return

    setError('')
    setMessage('')
    try {
      await donorApi.remove(pendingDelete.id)
      setMessage('Donor deleted successfully.')
      setPendingDelete(null)
      if (editingId === pendingDelete.id) cancelEditing()
      setLoading(true)
      setRefreshKey((value) => value + 1)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="management-grid" aria-label="Donor management">
      <section className="panel form-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">{editingId === null ? 'New record' : `Editing donor #${editingId}`}</p>
            <h2>{editingId === null ? 'Register a donor' : 'Update donor'}</h2>
          </div>
          <span className="panel-icon" aria-hidden="true">+</span>
        </div>

        <FeedbackMessage kind="error">{error}</FeedbackMessage>
        <FeedbackMessage kind="success">{message}</FeedbackMessage>

        <form className="record-form" onSubmit={submitForm}>
          <label>
            Full name
            <input
              autoComplete="name"
              maxLength="100"
              name="name"
              onChange={updateForm}
              required
              value={form.name}
            />
          </label>

          <div className="form-row">
            <label>
              Age
              <input
                max="120"
                min="0"
                name="age"
                onChange={updateForm}
                required
                type="number"
                value={form.age}
              />
            </label>
            <label>
              Gender
              <select name="gender" onChange={updateForm} required value={form.gender}>
                <option value="">Select</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </label>
          </div>

          <div className="form-row">
            <label>
              Blood group
              <select
                name="bloodGroup"
                onChange={updateForm}
                required
                value={form.bloodGroup}
              >
                <option value="">Select group</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>{formatBloodGroup(group)}</option>
                ))}
              </select>
            </label>
            <label>
              Phone
              <input
                autoComplete="tel"
                maxLength="15"
                minLength="7"
                name="phone"
                onChange={updateForm}
                required
                value={form.phone}
              />
            </label>
          </div>

          <label>
            Address <span className="optional-label">Optional</span>
            <input
              autoComplete="street-address"
              maxLength="255"
              name="address"
              onChange={updateForm}
              value={form.address}
            />
          </label>

          <label>
            Last donation date <span className="optional-label">Optional</span>
            <input
              name="lastDonationDate"
              onChange={updateForm}
              type="date"
              value={form.lastDonationDate}
            />
          </label>

          <div className="form-actions">
            <button className="button button-primary" disabled={saving} type="submit">
              {saving ? 'Saving…' : editingId === null ? 'Add donor' : 'Save changes'}
            </button>
            {editingId !== null && (
              <button className="button button-secondary" onClick={cancelEditing} type="button">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel list-panel">
        <div className="panel-heading list-heading">
          <div>
            <p className="eyebrow">Donor records</p>
            <h2>Registered donors</h2>
          </div>
          <label className="filter-control">
            <span className="sr-only">Filter by blood group</span>
            <select
              onChange={(event) => {
                setLoading(true)
                setError('')
                setBloodGroupFilter(event.target.value)
              }}
              value={bloodGroupFilter}
            >
              <option value="">All groups</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>{formatBloodGroup(group)}</option>
              ))}
            </select>
          </label>
        </div>

        <FeedbackMessage kind="error">{error}</FeedbackMessage>
        <FeedbackMessage kind="success">{message}</FeedbackMessage>

        {pendingDelete && (
          <div className="confirm-box" role="alert">
            <span>Delete {pendingDelete.name}?</span>
            <button className="button button-danger" onClick={deleteDonor} type="button">Delete</button>
            <button className="button button-secondary" onClick={() => setPendingDelete(null)} type="button">
              Keep donor
            </button>
          </div>
        )}

        {loading ? (
          <p className="empty-state">Loading donors…</p>
        ) : donors.length === 0 ? (
          <p className="empty-state">No donors found. Add the first donor using the form.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Blood group</th>
                  <th>Age</th>
                  <th>Phone</th>
                  <th>Last donation</th>
                  <th><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {donors.map((donor) => (
                  <tr key={donor.id}>
                    <td>
                      <strong>{donor.name}</strong>
                      <span className="secondary-text">{donor.address || 'No address provided'}</span>
                    </td>
                    <td><span className="blood-badge">{formatBloodGroup(donor.bloodGroup)}</span></td>
                    <td>{donor.age}</td>
                    <td>{donor.phone}</td>
                    <td>{formatDate(donor.lastDonationDate)}</td>
                    <td>
                      <div className="row-actions">
                        <button className="text-button" onClick={() => startEditing(donor)} type="button">
                          Edit
                        </button>
                        <button
                          className="text-button text-button-danger"
                          onClick={() => setPendingDelete(donor)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  )
}

export default DonorManagement
