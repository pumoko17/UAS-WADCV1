import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Lazy load pages for code splitting
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const TripList = lazy(() => import('./pages/TripList'));
const TripDetail = lazy(() => import('./pages/TripDetail'));
const TripForm = lazy(() => import('./pages/TripForm'));
const BucketList = lazy(() => import('./pages/BucketList'));

function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <Router>
          <Navbar />
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trips"
                element={
                  <ProtectedRoute>
                    <TripList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trips/new"
                element={
                  <ProtectedRoute>
                    <TripForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trips/:id"
                element={
                  <ProtectedRoute>
                    <TripDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trips/:id/edit"
                element={
                  <ProtectedRoute>
                    <TripForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bucket-list"
                element={
                  <ProtectedRoute>
                    <BucketList />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Suspense>
          <ToastContainer position="top-right" autoClose={3000} />
        </Router>
      </AuthProvider>
    </NotificationProvider>
  );
}

export default App;
