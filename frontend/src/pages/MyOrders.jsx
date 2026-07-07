import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { 
  ClipboardList, 
  Clock, 
  MapPin, 
  AlertCircle, 
  CheckCircle,
  Truck,
  Flame,
  ChefHat,
  Ban,
  PackageCheck
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/orders/my');
      setOrders(response.data.data);
    } catch (err) {
      console.error('Error fetching customer orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setActionLoading(true);
    try {
      const response = await api.patch(`/orders/${orderId}/cancel`);
      if (response.data.success) {
        alert('Order cancelled successfully.');
        fetchOrders(); // reload
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="flex items-center text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
            <Clock className="h-3.5 w-3.5 mr-1" />
            <span>Pending Approval</span>
          </span>
        );
      case 'accepted':
        return (
          <span className="flex items-center text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
            <CheckCircle className="h-3.5 w-3.5 mr-1" />
            <span>Accepted</span>
          </span>
        );
      case 'preparing':
        return (
          <span className="flex items-center text-xs font-semibold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
            <Flame className="h-3.5 w-3.5 mr-1" />
            <span>Preparing in Kitchen</span>
          </span>
        );
      case 'ready':
        return (
          <span className="flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <ChefHat className="h-3.5 w-3.5 mr-1" />
            <span>Ready for Pickup</span>
          </span>
        );
      case 'out_for_delivery':
        return (
          <span className="flex items-center text-xs font-semibold text-cyan-600 bg-cyan-50 px-2.5 py-1 rounded-full border border-cyan-200">
            <Truck className="h-3.5 w-3.5 mr-1 animate-bounce" />
            <span>Out for Delivery</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="flex items-center text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-300">
            <PackageCheck className="h-3.5 w-3.5 mr-1" />
            <span>Delivered</span>
          </span>
        );
      default: // cancelled
        return (
          <span className="flex items-center text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
            <Ban className="h-3.5 w-3.5 mr-1" />
            <span>Cancelled</span>
          </span>
        );
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
          <ClipboardList className="h-7 w-7 mr-2 text-slate-800" />
          <span>My Orders</span>
        </h1>
        <span className="bg-slate-200 text-slate-700 text-xs px-2.5 py-1 rounded-full font-bold">
          Total: {orders.length}
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-150 shadow-sm space-y-4">
          <ClipboardList className="h-16 w-16 text-slate-300 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900">No Orders Yet</h2>
          <p className="text-slate-500 text-sm">
            Once you order from the menu, your kitchen tickets and tracking states will appear here!
          </p>
          <Link
            to="/menu"
            className="inline-flex items-center bg-brand-500 hover:bg-brand-450 text-slate-900 font-bold px-5 py-2.5 rounded-xl text-xs transition-colors shadow-xs"
          >
            Order Food Now
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl border border-slate-150 shadow-sm p-5 sm:p-6 space-y-4 hover:border-slate-300 transition-all"
            >
              {/* Header: ID & Status */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 gap-3">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Ticket ID</span>
                  <span className="font-extrabold text-slate-900 text-sm block">#{order._id}</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Placed: {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>
                <div>{getStatusBadge(order.orderStatus)}</div>
              </div>

              {/* Items Summary */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Ordered Items</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {order.items.map((item) => (
                    <div key={item._id} className="flex items-center space-x-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-slate-900 block truncate">{item.name}</span>
                        <span className="text-[10px] text-slate-550">Qty: {item.quantity} x ₹{item.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing & Actions */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-3 border-t border-slate-100 gap-4">
                <div className="text-xs">
                  <span className="text-slate-500">Method: {order.paymentMethod}</span>
                  <span className="text-slate-300 mx-2">|</span>
                  <span className="text-slate-550">Total: </span>
                  <span className="text-brand-700 font-extrabold">₹{order.totalAmount}</span>
                </div>
                
                <div className="flex gap-2 w-full sm:w-auto">
                  {order.orderStatus === 'pending' && (
                    <button
                      onClick={() => handleCancelOrder(order._id)}
                      disabled={actionLoading}
                      className="flex-1 sm:flex-none text-center bg-red-50 text-red-500 border border-red-200 hover:bg-red-100 font-bold py-2 px-4 rounded-xl text-xs transition-colors"
                    >
                      Cancel Order
                    </button>
                  )}
                  {order.orderStatus !== 'cancelled' && (
                    <Link
                      to={`/orders/${order._id}/track`}
                      className="flex-1 sm:flex-none text-center bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-4 rounded-xl text-xs transition-colors"
                    >
                      Track Order Live
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
