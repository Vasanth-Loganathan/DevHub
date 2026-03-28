import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { Toaster } from 'sonner'
import AppLayout from './layouts/AppLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Invite from './pages/Invite'
import Dashboard from './pages/Dashboard'
import Collections from './pages/Collections'
import Tester from './pages/Tester'
import RequestLogs from './pages/RequestLogs'
import Bugs from './pages/Bugs'
import Environments from './pages/Environments'
import Team from './pages/Team'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function GuestRoute({ children }) {
  const { user } = useAuth()
  if (user) return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <>
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        duration={3000}
      />
      <Routes>
        <Route path="/login" element={
          <GuestRoute><Login /></GuestRoute>
        } />
        <Route path="/register" element={
          <GuestRoute><Register /></GuestRoute>
        } />
        <Route path="/invite/:token" element={<Invite />} />
        <Route path="/" element={
          <ProtectedRoute><AppLayout /></ProtectedRoute>
        }>
          <Route index element={
            <Navigate to="/dashboard" replace />
          } />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="collections" element={<Collections />} />
          <Route path="tester" element={<Tester />} />
          <Route path="request-logs" element={<RequestLogs />} />
          <Route path="bugs" element={<Bugs />} />
          <Route path="environments" element={<Environments />} />
          <Route path="team" element={<Team />} />
        </Route>
        <Route path="*" element={
          <Navigate to="/dashboard" replace />
        } />
      </Routes>
    </>
  )
}