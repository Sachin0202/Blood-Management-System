import { Link, NavLink } from 'react-router-dom'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: 'D' },
  { to: '/donors', label: 'Donors', icon: '＋' },
  { to: '/stock', label: 'Blood stock', icon: 'B' },
  { to: '/requests', label: 'Requests', icon: 'R' },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <Link className="brand" to="/dashboard" aria-label="BloodCare dashboard">
        <span className="brand-mark">+</span>
        <span>
          Blood<span className="brand-accent">Care</span>
        </span>
      </Link>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {links.map((link) => (
          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            key={link.to}
            to={link.to}
          >
            <span className="nav-icon" aria-hidden="true">
              {link.icon}
            </span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="online-dot" />
        <div>
          <strong>Care in motion</strong>
          <span>Every unit matters</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
