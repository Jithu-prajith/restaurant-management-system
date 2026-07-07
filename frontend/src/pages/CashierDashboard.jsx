import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  Receipt, 
  Search, 
  DollarSign, 
  Check, 
  CreditCard, 
  Clock, 
  User,
  AlertCircle
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CashierDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/orders');
      setOrders(response.data.data);
    } catch (err) {
      console.error('Error fetching cashier orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleMarkAsPaid = async (orderId) => {
    setActionLoading(true);
    try {
      // Create custom status update or custom payment status update.
      // Wait, we can patch status updates in the backend which sets paymentStatus = 'paid' when setting status to delivered or we can set paymentStatus separately.
      // Let's implement an endpoint or simply use the orderStatus patch, or mock it since paymentStatus is updated on delivery of COD.
      // Wait, let's write a quick endpoint to set paymentStatus on the backend, or we can use the orderStatus update.
      // Let's check: orderController has no custom patchPayment route, but we can write one or let cashier update the status/payment status.
      // Wait, we can patch the order payment status! Let's check how we can do it. We can add a route PATCH /api/orders/:id/payment in orders.js or just support updating the whole order in a manager endpoint.
      // Wait! Cashier can change paymentStatus to 'paid' when CoD cash is handed over. Let's make sure we support that!
      // In orderController.js we can add updatePaymentStatus or update the status.
      // Let's see: we can write a quick controller method in orderController.js for cashier: updatePaymentStatus.
      // Wait! Let's first make the frontend request PATCH /api/orders/${orderId}/payment and then add it in backend.
      const response = await api.patch(`/orders/${orderId}/payment`, {
        paymentStatus: 'paid'
      });

      if (response.data.success) {
        setOrders((prev) => prev.map((o) => (o._id === orderId ? response.data.data : o)));
        alert('Transaction marked as PAID successfully!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update transaction status');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  // Search filter
  const filteredOrders = orders.filter((o) => {
    const term = searchQuery.toLowerCase();
    return (
      o._id.toLowerCase().includes(term) ||
      (o.userId?.name || '').toLowerCase().includes(term) ||
      (o.userId?.phone || '').includes(term)
    );
  });

  // Calculate statistics
  const codUnpaidCount = orders.filter((o) => o.paymentMethod === 'Cash on Delivery' && o.paymentStatus === 'pending').length;
  const codPaidCount = orders.filter((o) => o.paymentMethod === 'Cash on Delivery' && o.paymentStatus === 'paid').length;
  const onlineTransactionsCount = orders.filter((o) => o.paymentMethod !== 'Cash on Delivery').length;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
          <Receipt className="h-8 w-8 mr-2 text-brand-655" />
          <span>Cashier Billing Console</span>
        </h1>
        <span className="bg-slate-200 text-slate-700 text-xs px-3 py-1 rounded-full font-bold">
          Total Transactions: {orders.length}
        </span>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl border p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-red-50 text-red-500 rounded-xl">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-semibold block uppercase">COD Unpaid Tickets</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{codUnpaidCount}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-500 rounded-xl">
            <Check className="h-6 w-6" />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-semibold block uppercase">COD Settled Tickets</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{codPaidCount}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-500 rounded-xl">
            <CreditCard className="h-6 w-6" />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-semibold block uppercase">Prepaid Transactions</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{onlineTransactionsCount}</span>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white rounded-2xl p-4 border border-slate-150 shadow-sm flex items-center mb-6">
        <Search className="h-5 w-5 text-slate-400 mr-3" />
        <input
          type="text"
          placeholder="Search transactions by Ticket ID, Customer Name, or Phone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full focus:outline-none text-sm text-slate-800"
        />
      </div>

      {/* Grid of Bills */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-450 border border-slate-150">
          No matching transaction records found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOrders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl border border-slate-150 p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Ticket ID</span>
                    <span className="font-extrabold text-slate-900 text-sm block">#{order._id.substring(18).toUpperCase()}</span>
                  </div>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                    order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'
                  }`}>
                    {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                  </span>
                </div>

                <div className="border-t border-slate-50 pt-3 text-xs space-y-2">
                  <div className="flex items-center text-slate-700">
                    <User className="h-4 w-4 mr-2 text-slate-400" />
                    <span className="font-bold">{order.userId?.name || 'Customer'}</span>
                  </div>
                  <div className="flex items-center text-slate-500">
                    <CreditCard className="h-4 w-4 mr-2 text-slate-400" />
                    <span>Mode: {order.paymentMethod}</span>
                  </div>
                  <div className="flex items-center text-slate-550">
                    <Clock className="h-4 w-4 mr-2 text-slate-400" />
                    <span>Status: <span className="font-semibold text-slate-700">{order.orderStatus}</span></span>
                  </div>
                </div>

                {/* Items */}
                <div className="bg-slate-50 p-3 rounded-lg text-[11px] text-slate-600 space-y-1">
                  {order.items?.map((item) => (
                    <div key={item._id} className="flex justify-between">
                      <span>{item.name} x {item.quantity}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                  <hr className="border-slate-200/50 my-1" />
                  <div className="flex justify-between font-extrabold text-slate-800">
                    <span>Payable Total</span>
                    <span>₹{order.totalAmount}</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              {order.paymentMethod === 'Cash on Delivery' && order.paymentStatus === 'pending' && (
                <div className="pt-4 mt-2">
                  <button
                    onClick={() => handleMarkAsPaid(order._id)}
                    disabled={actionLoading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1"
                  >
                    <Check className="h-4 w-4" />
                    <span>Settle Bill (Mark Paid)</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
