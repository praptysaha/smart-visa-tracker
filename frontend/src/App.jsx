
import { Navigate, Routes, Route } from 'react-router-dom';
import { useAuth } from './context/useAuth';

import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Passports from './pages/Passports';
import Visas from './pages/Visas';
import Documents from './pages/Documents';
import Reminders from './pages/Reminders';
import TravelHistory from './pages/TravelHistory';
import ComplianceChecklist from './pages/ComplianceChecklist';
import Vaccinations from './pages/Vaccinations';
import Insurance from './pages/Insurance';
import VisaRenewals from './pages/VisaRenewals';
import OverstayAlerts from './pages/OverstayAlerts';

// Protected Route
function ProtectedRoute({ children }) {
    const { user } = useAuth();

    return user ? children : <Navigate to="/login" replace />;
}

// Main App
function App() {
    const { user } = useAuth();

    return (
        <Routes>
            {/* Home Route */}
            <Route
                path="/"
                element={
                    <Navigate
                        to={user ? '/dashboard' : '/login'}
                        replace
                    />
                }
            />

            {/* Authentication Routes */}
            <Route
                path="/login"
                element={
                    user ? <Navigate to="/dashboard" replace /> : <Login />
                }
            />

            <Route
                path="/register"
                element={
                    user ? <Navigate to="/dashboard" replace /> : <Register />
                }
            />

            <Route
                path="/forgot-password"
                element={<ForgotPassword />}
            />

            <Route
                path="/reset-password/:token"
                element={<ResetPassword />}
            />

            {/* Dashboard Route */}
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

            {/* Passport Management Route */}
            <Route
                path="/passports"
                element={
                    <ProtectedRoute>
                        <Passports />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/visas"
                element={
                    <ProtectedRoute>
                        <Visas />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/documents"
                element={
                    <ProtectedRoute>
                        <Documents />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/reminders"
                element={
                    <ProtectedRoute>
                        <Reminders />
                    </ProtectedRoute>
                }
            />

            {/* Travel History Route */}
            <Route
                path="/travel-history"
                element={
                    <ProtectedRoute>
                        <TravelHistory />
                    </ProtectedRoute>
                }
            />

            {/* Destination Compliance Checklist Route */}
            <Route
                path="/compliance-checklists"
                element={
                    <ProtectedRoute>
                        <ComplianceChecklist />
                    </ProtectedRoute>
                }
            />

            {/* Vaccination Management Route */}
            <Route
                path="/vaccinations"
                element={
                    <ProtectedRoute>
                        <Vaccinations />
                    </ProtectedRoute>
                }
            />

            {/* Travel Insurance Management Route */}
            <Route
                path="/insurances"
                element={
                    <ProtectedRoute>
                        <Insurance />
                    </ProtectedRoute>
                }
            />

            {/* Visa Renewal History Route */}
            <Route
                path="/visa-renewals"
                element={
                    <ProtectedRoute>
                        <VisaRenewals />
                    </ProtectedRoute>
                }
            />

            {/* Visa Overstay Alerts Route */}
            <Route
                path="/overstay-alerts"
                element={
                    <ProtectedRoute>
                        <OverstayAlerts />
                    </ProtectedRoute>
                }
            />

            {/* Invalid Route */}
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}

export default App;
