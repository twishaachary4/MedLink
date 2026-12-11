import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import ScrollManager from './components/ScrollManager';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';

import PatientLayout from './pages/patient/PatientLayout';
import PatientHome from './pages/patient/PatientHome';
import PatientInbox from './pages/patient/PatientInbox';
import DoctorsVisited from './pages/patient/DoctorsVisited';
import SendToDoctor from './pages/patient/SendToDoctor';
import PatientProfile from './pages/patient/PatientProfile';

import DoctorLayout from './pages/doctor/DoctorLayout';
import DoctorHome from './pages/doctor/DoctorHome';
import DoctorPatients from './pages/doctor/DoctorPatients';
import AiScreeningPage from './pages/doctor/AiScreeningPage';
import AuditTrailPage from './pages/doctor/AuditTrailPage';
import DoctorProfile from './pages/doctor/DoctorProfile';

function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 40 }}>Loading session...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'doctor' ? '/doctor' : '/patient'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollManager />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />

            <Route
              path="/patient"
              element={
                <ProtectedRoute role="patient">
                  <PatientLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<PatientHome />} />
              <Route path="inbox" element={<PatientInbox />} />
              <Route path="doctors-visited" element={<DoctorsVisited />} />
              <Route path="send" element={<SendToDoctor />} />
              <Route path="profile" element={<PatientProfile />} />
            </Route>

            <Route
              path="/doctor"
              element={
                <ProtectedRoute role="doctor">
                  <DoctorLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DoctorHome />} />
              <Route path="patients" element={<DoctorPatients />} />
              <Route path="screening" element={<AiScreeningPage />} />
              <Route path="audit-trail" element={<AuditTrailPage />} />
              <Route path="review-queue" element={<Navigate to="/doctor/audit-trail" replace />} />
              <Route path="profile" element={<DoctorProfile />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
