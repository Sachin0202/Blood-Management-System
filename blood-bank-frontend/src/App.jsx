import { useState } from 'react'
import BloodManagement from './pages/BloodManagement.jsx'
import DonorManagement from './pages/DonorManagement.jsx'

function App() {
  const [activePage, setActivePage] = useState('donors')

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Blood Bank home">
          <span className="brand-mark" aria-hidden="true">B+</span>
          <span>
            <strong>Blood Bank</strong>
            <small>Donor and inventory management</small>
          </span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <button
            className={activePage === 'donors' ? 'nav-button active' : 'nav-button'}
            onClick={() => setActivePage('donors')}
            type="button"
          >
            Donors
          </button>
          <button
            className={activePage === 'blood' ? 'nav-button active' : 'nav-button'}
            onClick={() => setActivePage('blood')}
            type="button"
          >
            Blood stock
          </button>
        </nav>
      </header>

      <main className="main-content">
        <div className="page-intro">
          <p className="eyebrow">Blood bank management system</p>
          <h1>{activePage === 'donors' ? 'Donor management' : 'Blood stock management'}</h1>
          <p>
            {activePage === 'donors'
              ? 'Register donors and keep their contact and blood group details up to date.'
              : 'Track available units by blood group and update inventory as needed.'}
          </p>
        </div>
        {activePage === 'donors' ? <DonorManagement /> : <BloodManagement />}
      </main>

      <footer className="footer">
        Blood Bank Management · Connected to the Spring Boot API
      </footer>
    </div>
  )
}

export default App
