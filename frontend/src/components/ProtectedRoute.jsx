import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // If user role is not authorized, redirect to their home or role-specific panel
    switch (user?.role) {
      case 'admin':
        return <Navigate to="/admin" replace />;
      case 'chef':
        return <Navigate to="/kitchen" replace />;
      case 'delivery':
        return <Navigate to="/delivery" replace />;
      case 'cashier':
        return <Navigate to="/cashier" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  return children;
}
