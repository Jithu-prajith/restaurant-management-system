import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  Calendar, 
  Users, 
  Clock, 
  UtensilsCrossed, 
  AlertCircle, 
  CheckCircle2, 
  Trash2,
  BookmarkCheck
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const TIME_SLOTS = [
  '12:00', '13:00', '14:00', '18:00', '19:00', '20:00', '21:00', '22:00'
];

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking Form State
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  // Check Availability States
  const [checking, setChecking] = useState(false);
  const [availableMsg, setAvailableMsg] = useState('');
  const [isAvailable, setIsAvailable] = useState(false);
  const [checkError, setCheckError] = useState('');

  // Submission States
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/reservations/my');
      setReservations(response.data.data);
    } catch (err) {
      console.error('Error fetching reservations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCheckAvailability = async () => {
    setCheckError('');
    setAvailableMsg('');
    setIsAvailable(false);

    if (!date || !time || !guests) {
      setCheckError('Please provide Date, Time Slot, and Guest Count');
      return;
    }

    setChecking(true);
    try {
      const response = await api.get('/reservations/availability', {
        params: { date, time, guests },
      });

      if (response.data.success) {
        setIsAvailable(response.data.available);
        setAvailableMsg(response.data.message);
      }
    } catch (err) {
      setCheckError(err.response?.data?.message || 'Error checking table availability');
    } finally {
      setChecking(false);
    }
  };

  const handleCreateReservation = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!customerName || !phone || !date || !time || !guests) {
      setSubmitError('Please complete all required fields');
      return;
    }

    setSubmitLoading(true);
    try {
      const response = await api.post('/reservations', {
        customerName,
        phone,
        date,
        time,
        guests,
        specialRequests,
      });

      if (response.data.success) {
        setSubmitSuccess(response.data.message);
        // Reset Form
        setCustomerName('');
        setPhone('');
        setDate('');
        setSpecialRequests('');
        setIsAvailable(false);
        setAvailableMsg('');
        
        // Reload List
        fetchReservations();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to complete reservation booking');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCancelReservation = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this table booking?')) return;
    try {
      const response = await api.patch(`/reservations/${id}/cancel`);
      if (response.data.success) {
        alert('Reservation cancelled successfully.');
        fetchReservations();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel reservation');
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-brand-655 font-bold text-xs uppercase tracking-widest bg-brand-50 px-3 py-1 rounded-full">Reserve Seating</span>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-2">Dine-In Reservations</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left Side: Booking form */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-150 shadow-sm space-y-6">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <UtensilsCrossed className="h-5 w-5 text-slate-700" />
            <h2 className="text-lg font-bold text-slate-900">Book a Table</h2>
          </div>

          <form onSubmit={handleCreateReservation} className="space-y-4">
            {submitError && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
                <span className="text-xs text-red-700">{submitError}</span>
              </div>
            )}
            {submitSuccess && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md flex items-start space-x-3">
                <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                <span className="text-xs text-green-700">{submitSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-550 uppercase mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 uppercase mb-1">Phone</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contact Phone"
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-550 uppercase mb-1">Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setIsAvailable(false);
                    setAvailableMsg('');
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 uppercase mb-1">Time Slot</label>
                <select
                  value={time}
                  onChange={(e) => {
                    setTime(e.target.value);
                    setIsAvailable(false);
                    setAvailableMsg('');
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none text-slate-700 bg-white"
                >
                  {TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 uppercase mb-1">Guests</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={20}
                  value={guests}
                  onChange={(e) => {
                    setGuests(Number(e.target.value));
                    setIsAvailable(false);
                    setAvailableMsg('');
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Check Availability Trigger */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleCheckAvailability}
                disabled={checking || !date}
                className="w-full bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold py-2.5 rounded-xl transition-all disabled:opacity-50"
              >
                {checking ? 'Checking availability...' : 'Check Table Availability'}
              </button>
            </div>

            {/* Check Availability Result Banner */}
            {checkError && (
              <p className="text-red-500 text-xs mt-1 font-semibold flex items-center">
                <AlertCircle className="h-4 w-4 mr-1 shrink-0" />
                <span>{checkError}</span>
              </p>
            )}
            {availableMsg && (
              <div className={`p-3 rounded-lg border text-xs font-medium flex items-center ${
                isAvailable 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}>
                {isAvailable ? <CheckCircle2 className="h-4.5 w-4.5 mr-2 text-emerald-500 shrink-0" /> : <AlertCircle className="h-4.5 w-4.5 mr-2 text-red-500 shrink-0" />}
                <span>{availableMsg}</span>
              </div>
            )}

            {/* Special Instructions */}
            {isAvailable && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="block text-xs font-semibold text-slate-550 uppercase mb-1">Special Requests (Optional)</label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. High-chair for baby, window seat, birthday celebrations..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="w-full bg-brand-500 hover:bg-brand-450 text-slate-900 font-bold py-3 rounded-xl transition-all text-xs shadow-md"
                >
                  {submitLoading ? 'Reserving...' : 'Confirm Reservation'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Right Side: Reservation History */}
        <div className="space-y-6">
          <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
            <Calendar className="h-5 w-5 text-slate-700" />
            <h2 className="text-lg font-bold text-slate-900">Your Booking History</h2>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : reservations.length === 0 ? (
            <div className="text-slate-400 text-sm py-4">No reservations scheduled yet.</div>
          ) : (
            <div className="space-y-4">
              {reservations.map((res) => {
                const dateStr = new Date(res.reservationDate).toLocaleDateString([], {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                return (
                  <div
                    key={res._id}
                    className="bg-white rounded-2xl border border-slate-150 p-5 shadow-xs hover:border-slate-300 transition-all space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xs font-bold text-slate-405 uppercase tracking-wide">Reserved Seating</h4>
                        <span className="text-md font-extrabold text-slate-900 mt-0.5 block">
                          Table #{res.tableNumber}
                        </span>
                      </div>
                      <div>
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
                          res.status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-250'
                            : res.status === 'pending'
                            ? 'bg-amber-50 text-amber-600 border-amber-250'
                            : res.status === 'completed'
                            ? 'bg-blue-50 text-blue-600 border-blue-250'
                            : 'bg-red-50 text-red-500 border-red-200'
                        }`}>
                          {res.status}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs text-slate-550 border-t border-b border-slate-50 py-3">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1 text-slate-400" />
                        <span>{dateStr}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1 text-slate-400" />
                        <span>{res.reservationTime}</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1 text-slate-400" />
                        <span>{res.guests} Guests</span>
                      </div>
                    </div>

                    {res.specialRequests && (
                      <p className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <span className="font-semibold text-slate-600 block mb-0.5">Requests:</span>
                        {res.specialRequests}
                      </p>
                    )}

                    {(res.status === 'pending' || res.status === 'confirmed') && (
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleCancelReservation(res._id)}
                          className="text-[10px] font-bold text-red-500 hover:text-red-650 flex items-center space-x-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Cancel Reservation</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
