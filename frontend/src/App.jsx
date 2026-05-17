import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import { AuthContext } from './context/AuthContext';

// Lazy loading pages could be added here, but for simplicity we'll import them directly once created
// We'll replace these with actual imports later
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const SignupPage = React.lazy(() => import('./pages/SignupPage'));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const StockDetailsPage = React.lazy(() => import('./pages/StockDetailsPage'));
const UserPanelPage = React.lazy(() => import('./pages/UserPanelPage'));
const AdminPanelPage = React.lazy(() => import('./pages/AdminPanelPage'));

function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col transition-colors duration-200">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <React.Suspense fallback={<div className="flex justify-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>}>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
              <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <SignupPage />} />
              <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />

              {/* Protected User Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/stock/:symbol" element={<StockDetailsPage />} />
                <Route path="/portfolio" element={<UserPanelPage />} />
              </Route>

              {/* Protected Admin Routes */}
              <Route element={<ProtectedRoute adminOnly={true} />}>
                <Route path="/admin" element={<AdminPanelPage />} />
              </Route>
              
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </React.Suspense>
        </main>
      </div>
    </Router>
  );
}

export default App;
