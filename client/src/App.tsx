import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ShowDetailsPage from './pages/ShowDetailsPage';
import DogListPage from './pages/DogListPage';
import AwardJudgingPage from './pages/AwardJudgingPage';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/show/:showId"
            element={
              <ProtectedRoute>
                <ShowDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/show/:showId/dogs"
            element={
              <ProtectedRoute>
                <DogListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/show/:showId/awards"
            element={
              <ProtectedRoute>
                <AwardJudgingPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </Router>
    </AuthProvider>
  );
}

export default App;
