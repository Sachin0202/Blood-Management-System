import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BLOOD_GROUPS, formatBloodGroup } from '../../constants.js'
import { getToken } from '../../services/api.js'
import { requestService } from '../../services/requestService.js'

const initialForm = {
  patientName: '',
  hospitalName: '',
  bloodGroup: '',
  unitsRequired: '1',
}

function AddRequest() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedRequest, setSubmittedRequest] = useState(null)
  const isAdmin = Boolean(getToken())

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const request = await requestService.create({
        ...form,
        unitsRequired: Number(form.unitsRequired),
      })
      if (isAdmin) {
        navigate('/requests', { state: { notice: `Request #${request.id} submitted.` } })
      } else {
        setSubmittedRequest(request)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (submittedRequest) {
    return (
      <main className="public-request-page">
        <Link className="brand" to="/login">
          <span className="brand-mark">+</span>
          <span>Blood<span className="brand-accent">Care</span></span>
        </Link>
        <section className="panel request-success">
          <span className="success-check" aria-hidden="true">✓</span>
          <span className="eyebrow">REQUEST RECEIVED</span>
          <h1>We’re here to help.</h1>
          <p>Your blood request has been submitted. Please keep this reference number.</p>
          <div className="reference-number">Request #{submittedRequest.id}</div>
          <Link className="button button-primary" to="/login">Return to sign in</Link>
        </section>
      </main>
    )
  }

  return (
    <main className="public-request-page">
      <div className="public-request-top">
        <Link className="brand" to="/login">
          <span className="brand-mark">+</span>
          <span>Blood<span className="brand-accent">Care</span></span>
        </Link>
        {isAdmin && <Link className="button button-secondary" to="/requests">Back to requests</Link>}
      </div>
      <section className="public-request-content">
        <span className="eyebrow">BLOOD REQUEST</span>
        <h1>Request the help you need.</h1>
        <p className="muted-copy">
          Share a few details with our team. We’ll review your request as soon as possible.
        </p>
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field">
              <span>Patient name</span>
              <input
                maxLength="100"
                name="patientName"
                onChange={updateField}
                required
                value={form.patientName}
              />
            </label>
            <label className="field">
              <span>Hospital name</span>
              <input
                maxLength="150"
                name="hospitalName"
                onChange={updateField}
                required
                value={form.hospitalName}
              />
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
              <span>Units required</span>
              <input
                min="1"
                name="unitsRequired"
                onChange={updateField}
                required
                type="number"
                value={form.unitsRequired}
              />
            </label>
          </div>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <div className="form-actions">
            <button className="button button-primary" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit request'}
            </button>
          </div>
        </form>
        <p className="request-security-note">Your details are shared with the blood bank team to process this request.</p>
      </section>
    </main>
  )
}

export default AddRequest
