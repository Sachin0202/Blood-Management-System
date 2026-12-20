import { useState } from 'react'
import { BLOOD_GROUPS, formatBloodGroup } from '../constants.js'

const emptyDonor = {
  name: '',
  age: '',
  gender: '',
  phone: '',
  bloodGroup: '',
  address: '',
}

function DonorForm({ initialValues = emptyDonor, onSubmit, submitLabel }) {
  const [form, setForm] = useState({ ...emptyDonor, ...initialValues })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await onSubmit({ ...form, age: Number(form.age) })
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="panel form-panel" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="field">
          <span>Full name</span>
          <input
            maxLength="100"
            name="name"
            onChange={updateField}
            placeholder="e.g. Maya Johnson"
            required
            value={form.name}
          />
        </label>
        <label className="field">
          <span>Age</span>
          <input
            max="120"
            min="0"
            name="age"
            onChange={updateField}
            required
            type="number"
            value={form.age}
          />
        </label>
        <label className="field">
          <span>Gender</span>
          <input
            maxLength="20"
            name="gender"
            onChange={updateField}
            required
            value={form.gender}
          />
        </label>
        <label className="field">
          <span>Phone number</span>
          <input
            maxLength="15"
            name="phone"
            onChange={updateField}
            pattern="[+0-9() .-]{7,15}"
            placeholder="9876543210"
            required
            value={form.phone}
          />
          <small>Use 7–15 digits, spaces, or phone punctuation.</small>
        </label>
        <label className="field">
          <span>Blood group</span>
          <select name="bloodGroup" onChange={updateField} required value={form.bloodGroup}>
            <option value="">Select a blood group</option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>{formatBloodGroup(group)}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Address <small>(optional)</small></span>
          <input
            maxLength="255"
            name="address"
            onChange={updateField}
            value={form.address}
          />
        </label>
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="form-actions">
        <button className="button button-primary" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default DonorForm
