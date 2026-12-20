import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import AddDonor from './pages/donor/AddDonor.jsx'
import DonorList from './pages/donor/DonorList.jsx'
import EditDonor from './pages/donor/EditDonor.jsx'
import AddRequest from './pages/request/AddRequest.jsx'
import RequestDetails from './pages/request/RequestDetails.jsx'
import RequestList from './pages/request/RequestList.jsx'
import BloodStock from './pages/stock/BloodStock.jsx'
import UpdateStock from './pages/stock/UpdateStock.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/request/new" element={<AddRequest />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/donors" element={<DonorList />} />
            <Route path="/donors/new" element={<AddDonor />} />
            <Route path="/donors/:id/edit" element={<EditDonor />} />
            <Route path="/stock" element={<BloodStock />} />
            <Route path="/stock/:bloodGroup/edit" element={<UpdateStock />} />
            <Route path="/requests" element={<RequestList />} />
            <Route path="/requests/new" element={<AddRequest />} />
            <Route path="/requests/:id" element={<RequestDetails />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
