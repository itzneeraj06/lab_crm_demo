import { Navigate, Route, Routes } from 'react-router-dom'
import { useStore } from './store/Store'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Customers from './pages/Customers'
import CustomerDetail from './pages/CustomerDetail'
import Bookings from './pages/Bookings'
import NewBooking from './pages/NewBooking'
import BookingDetail from './pages/BookingDetail'
import Tests from './pages/Tests'
import TestDetail from './pages/TestDetail'
import Reports from './pages/Reports'
import ReportView from './pages/ReportView'
import Requests from './pages/Requests'
import RequestDetail from './pages/RequestDetail'
import Labs from './pages/Labs'
import LabDetail from './pages/LabDetail'
import Staff from './pages/Staff'
import Billing from './pages/Billing'
import InvoiceView from './pages/InvoiceView'
import Settings from './pages/Settings'
import Analytics from './pages/Analytics'
import Marketing from './pages/Marketing'
import CampaignDetail from './pages/CampaignDetail'

function Protected({ children, mainOnly }) {
  const { user, isMain } = useStore()
  if (!user) return <Navigate to="/login" replace />
  if (mainOnly && !isMain) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { user } = useStore()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/report/:bookingId/:itemId" element={<Protected><ReportView /></Protected>} />
      <Route path="/invoice/:bookingId" element={<Protected><InvoiceView /></Protected>} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="customers" element={<Customers />} />
        <Route path="customers/:id" element={<CustomerDetail />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="bookings/new" element={<NewBooking />} />
        <Route path="bookings/:id" element={<BookingDetail />} />
        <Route path="tests" element={<Tests />} />
        <Route path="tests/:id" element={<TestDetail />} />
        <Route path="reports" element={<Reports />} />
        <Route path="requests" element={<Requests />} />
        <Route path="requests/:id" element={<RequestDetail />} />
        <Route path="labs" element={<Protected mainOnly><Labs /></Protected>} />
        <Route path="labs/:id" element={<Protected mainOnly><LabDetail /></Protected>} />
        <Route path="staff" element={<Protected mainOnly><Staff /></Protected>} />
        <Route path="billing" element={<Billing />} />
        <Route path="marketing" element={<Marketing />} />
        <Route path="marketing/:id" element={<CampaignDetail />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
