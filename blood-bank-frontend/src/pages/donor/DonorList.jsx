import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PageState from '../../components/PageState.jsx'
import { BLOOD_GROUPS, formatBloodGroup, formatDate } from '../../constants.js'
import { donorService } from '../../services/donorService.js'

const EMPTY_DONORS = []

function DonorList() {
  const location = useLocation()
  const [queryResult, setQueryResult] = useState(null)
  const [bloodGroup, setBloodGroup] = useState('')
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState(location.state?.notice || '')

  useEffect(() => {
    let active = true
    donorService.getAll(bloodGroup || undefined)
      .then((result) => {
        if (active) setQueryResult({ bloodGroup, donors: result })
      })
      .catch((requestError) => {
        if (active) setQueryResult({ bloodGroup, error: requestError.message })
      })

    return () => {
      active = false
    }
  }, [bloodGroup])

  const currentResult = queryResult?.bloodGroup === bloodGroup ? queryResult : null
  const donors = currentResult?.donors || EMPTY_DONORS
  const loading = !currentResult
  const error = currentResult?.error || ''

  const visibleDonors = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return donors
    return donors.filter((donor) =>
      [donor.name, donor.age, donor.gender, donor.phone, donor.address, donor.bloodGroup]
        .some((value) => String(value ?? '').toLowerCase().includes(query)),
    )
  }, [donors, search])

  async function deleteDonor(donor) {
    if (!window.confirm(`Remove ${donor.name} from the donor directory?`)) return

    try {
      setActionError('')
      await donorService.remove(donor.id)
      setQueryResult((current) => (
        current?.bloodGroup === bloodGroup
          ? { ...current, donors: current.donors.filter((entry) => entry.id !== donor.id) }
          : current
      ))
      setNotice('Donor removed.')
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">DONOR DIRECTORY</span>
          <h2>Donors</h2>
          <p>Keep donor details close and easy to manage.</p>
        </div>
        <Link className="button button-primary" to="/donors/new">
          <span aria-hidden="true">＋</span> Add donor
        </Link>
      </div>

      {notice && (
        <div className="alert alert-success" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss message" onClick={() => setNotice('')} type="button">×</button>
        </div>
      )}
      {actionError && <div className="alert alert-error" role="alert">{actionError}</div>}
      <section className="panel data-panel">
        <div className="table-toolbar">
          <label className="search-field">
            <span className="sr-only">Search donors</span>
            <span aria-hidden="true">⌕</span>
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, phone or address"
              value={search}
            />
          </label>
          <label className="filter-field">
            <span className="sr-only">Filter by blood group</span>
            <select onChange={(event) => setBloodGroup(event.target.value)} value={bloodGroup}>
              <option value="">All blood groups</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>{formatBloodGroup(group)}</option>
              ))}
            </select>
          </label>
        </div>

        <PageState error={error} loading={loading}>
          {visibleDonors.length ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>Blood group</th>
                    <th>Age / gender</th>
                    <th>Phone</th>
                    <th>Last donation</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {visibleDonors.map((donor) => (
                    <tr key={donor.id}>
                      <td>
                        <div className="person-cell">
                          <span className="person-avatar">{donor.name?.charAt(0)?.toUpperCase()}</span>
                          <span>
                            <strong>{donor.name}</strong>
                            <small>{donor.address || 'Address not provided'}</small>
                          </span>
                        </div>
                      </td>
                      <td><span className="blood-type">{formatBloodGroup(donor.bloodGroup)}</span></td>
                      <td>{donor.age} / {donor.gender}</td>
                      <td>{donor.phone}</td>
                      <td>{donor.lastDonationDate ? formatDate(donor.lastDonationDate) : 'Not recorded'}</td>
                      <td>
                        <div className="row-actions">
                          <Link className="button button-small button-secondary" to={`/donors/${donor.id}/edit`}>
                            Edit
                          </Link>
                          <button
                            className="button button-small button-danger-quiet"
                            onClick={() => deleteDonor(donor)}
                            type="button"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">＋</span>
              <h3>{search || bloodGroup ? 'No matching donors' : 'Your donor directory is ready'}</h3>
              <p>{search || bloodGroup ? 'Try another search or filter.' : 'Add your first donor to get started.'}</p>
              {!search && !bloodGroup && (
                <Link className="button button-primary" to="/donors/new">Add first donor</Link>
              )}
            </div>
          )}
        </PageState>
      </section>
    </>
  )
}

export default DonorList
