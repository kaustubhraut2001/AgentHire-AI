import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ProfilePage from './pages/ProfilePage'
import ResumeUploadPage from './pages/ResumeUploadPage'
import JobsListPage from './pages/JobsListPage'
import JobDetailsPage from './pages/JobDetailsPage'
import MatchAnalysisPage from './pages/MatchAnalysisPage'
import ResumeTailoringPage from './pages/ResumeTailoringPage'
import RecruiterMessagePage from './pages/RecruiterMessagePage'
import ApplicationTrackerPage from './pages/ApplicationTrackerPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/resume" element={<ResumeUploadPage />} />
            <Route path="/jobs" element={<JobsListPage />} />
            <Route path="/jobs/:jobId" element={<JobDetailsPage />} />
            <Route path="/match/:jobId" element={<MatchAnalysisPage />} />
            <Route path="/tailor/:jobId" element={<ResumeTailoringPage />} />
            <Route path="/outreach/:applicationId" element={<RecruiterMessagePage />} />
            <Route path="/applications" element={<ApplicationTrackerPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
