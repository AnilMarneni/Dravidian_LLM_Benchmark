import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import './App.css';

const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Datasets = lazy(() => import('./pages/Datasets'));
const OCRParser = lazy(() => import('./pages/OCRParser'));
const RunBenchmark = lazy(() => import('./pages/RunBenchmark'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      <span className="text-xs text-textMuted font-semibold uppercase tracking-wider animate-pulse">
        Loading View...
      </span>
    </div>
  </div>
);

// Protected Route Component for route authorization checks
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <span className="text-xs text-textMuted font-semibold uppercase tracking-wider animate-pulse">
            Verifying Analyst Token...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Auth Endpoint */}
            <Route path="/login" element={<Login />} />
            
            {/* Protected Dashboard Route */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            
            {/* Protected Datasets Route */}
            <Route
              path="/datasets"
              element={
                <ProtectedRoute>
                  <Datasets />
                </ProtectedRoute>
              }
            />

            {/* Protected OCR Ingestor Route */}
            <Route
              path="/ocr-parser"
              element={
                <ProtectedRoute>
                  <OCRParser />
                </ProtectedRoute>
              }
            />

            {/* Protected RunBenchmark Route */}
            <Route
              path="/run-benchmark"
              element={
                <ProtectedRoute>
                  <RunBenchmark />
                </ProtectedRoute>
              }
            />

            {/* Protected Leaderboard Route */}
            <Route
              path="/leaderboard"
              element={
                <ProtectedRoute>
                  <Leaderboard />
                </ProtectedRoute>
              }
            />
            
            {/* Catch-all Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;
