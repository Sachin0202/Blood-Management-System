import { useLocation, useNavigate } from 'react-router-dom'
import { clearToken } from '../services/api.js'

const pageTitles = [
  ['/dashboard', 'Dashboard'],
  ['/donors/new', 'Add donor'],
  ['/donors/', 'Donor details'],
  ['/donors', 'Donors'],
  ['/stock/', 'Update stock'],
  ['/stock', 'Blood stock'],
  ['/requests/new', 'New blood request'],
  ['/requests/', 'Request details'],
  ['/requests', 'Blood requests'],
]

function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const title =
    pageTitles.find(([path]) =>
      path.endsWith('/') ? location.pathname.startsWith(path) : location.pathname === path,
    )?.[1] || 'Blood bank'

  function signOut() {
    clearToken()
    navigate('/login', { replace: true })
  }

  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">BloodCare / Management</p>
        <h1 className="topbar-title">{title}</h1>
      </div>
      <div className="topbar-actions">
        <span className="admin-chip">
          <span className="avatar">A</span>
          <span>Administrator</span>
        </span>
        <button className="button button-quiet" onClick={signOut} type="button">
          Sign out
        </button>
      </div>
    </header>
  )
}

export default Navbar
