import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import { Toaster } from 'react-hot-toast';

// Redirect authenticated users away from auth pages
const AuthRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) return null;
    if (isAuthenticated) return <Navigate to="/dashboard" replace />;
    return children;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            background: '#1e293b',
                            color: '#f8fafc',
                            borderRadius: '12px',
                            fontSize: '14px',
                            fontWeight: '500',
                        },
                        success: {
                            iconTheme: { primary: '#006B3F', secondary: '#fff' },
                        },
                        error: {
                            iconTheme: { primary: '#CE1126', secondary: '#fff' },
                        },
                    }}
                />
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={
                        <AuthRoute><LoginPage /></AuthRoute>
                    } />
                    <Route path="/register" element={
                        <AuthRoute><RegisterPage /></AuthRoute>
                    } />
                    <Route path="/dashboard" element={
                        <ProtectedRoute><DashboardPage /></ProtectedRoute>
                    } />
                    {/* Catch-all redirect */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;
