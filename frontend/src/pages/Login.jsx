import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../features/authSlice';
import { LogIn, Mail, Lock, AlertCircle } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      switch (user.role) {
        case 'admin': navigate('/admin'); break;
        case 'chef': navigate('/kitchen'); break;
        case 'delivery': navigate('/delivery'); break;
        case 'cashier': navigate('/cashier'); break;
        default: navigate('/'); break;
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!email || !password) {
      setValidationError('Please fill in all fields');
      return;
    }

    dispatch(loginUser({ email, password }));
  };

  return (
    <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Welcome Back to Flavoria
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Or{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-500">
            register a new customer account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-md rounded-xl sm:px-10 border border-slate-100">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Error Message */}
            {(validationError || error) && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
                <span className="text-sm text-red-700">{validationError || error}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 sm:text-sm"
                  placeholder="customer@restaurant.com"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-500"
                >
                  Forgot your password?
                </Link>
              </div>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 sm:text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-slate-900 bg-brand-500 hover:bg-brand-450 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
          </form>

          {/* Quick Login Helpers */}
          <div className="mt-6 border-t border-slate-100 pt-6">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center mb-3">
              Developer Demo Logins
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => {
                  setEmail('admin@restaurant.com');
                  setPassword('password123');
                }}
                className="text-left px-2 py-1.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 border border-slate-200 transition-colors"
              >
                🔑 Admin Dashboard
              </button>
              <button
                onClick={() => {
                  setEmail('chef@restaurant.com');
                  setPassword('password123');
                }}
                className="text-left px-2 py-1.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 border border-slate-200 transition-colors"
              >
                🍳 Chef (Kitchen)
              </button>
              <button
                onClick={() => {
                  setEmail('delivery@restaurant.com');
                  setPassword('password123');
                }}
                className="text-left px-2 py-1.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 border border-slate-200 transition-colors"
              >
                🛵 Delivery Partner
              </button>
              <button
                onClick={() => {
                  setEmail('customer@restaurant.com');
                  setPassword('password123');
                }}
                className="text-left px-2 py-1.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 border border-slate-200 transition-colors"
              >
                🍲 Customer Portal
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
