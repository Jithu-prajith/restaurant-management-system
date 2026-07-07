import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { loadMe } from '../features/authSlice';
import api from '../services/api';
import { User, Mail, Phone, MapPin, Shield, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Profile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name || !phone) {
      setError('Name and Phone are required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await api.put('/auth/profile', {
        name,
        phone,
        address,
      });

      if (response.data.success) {
        setSuccess('Profile updated successfully!');
        // Update Redux state
        dispatch(loadMe());
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-8">
        My Profile
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Side: Role details */}
        <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex flex-col items-center text-center self-start">
          <div className="h-20 w-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-650 uppercase font-black text-xl border-2 border-brand-500 shadow-md">
            {user?.name ? user.name.charAt(0) : '?'}
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-4">{user?.name}</h2>
          <span className="text-xs text-slate-400 mt-0.5 block">{user?.email}</span>

          <div className="mt-5 inline-flex items-center space-x-1.5 bg-slate-900 text-brand-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Shield className="h-3.5 w-3.5" />
            <span>Role: {user?.role}</span>
          </div>
        </div>

        {/* Right Side: Account Settings Form */}
        <div className="md:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-150 shadow-sm space-y-6">
          <h3 className="text-md font-bold text-slate-900 pb-3 border-b border-slate-100">Personal Information</h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
                <span className="text-xs text-red-700">{error}</span>
              </div>
            )}
            {success && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md flex items-start space-x-3">
                <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                <span className="text-xs text-green-700">{success}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-550 uppercase mb-1">Full Name</label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4.5 w-4.5 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-555 uppercase mb-1">Email Address (Read-only)</label>
              <div className="relative rounded-md shadow-sm opacity-60">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4.5 w-4.5 text-slate-400" />
                </div>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 cursor-not-allowed focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-550 uppercase mb-1">Contact Phone</label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-4.5 w-4.5 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-550 uppercase mb-1">Default Delivery Address</label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 pt-3 flex items-start pointer-events-none">
                  <MapPin className="h-4.5 w-4.5 text-slate-400" />
                </div>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                  placeholder="Apartment/Street, Area name, City"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-brand-500 hover:bg-brand-450 text-slate-900 font-bold py-2.5 px-6 rounded-xl transition-all text-xs shadow-xs"
              >
                {loading ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
