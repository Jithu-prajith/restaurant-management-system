import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { initSocket, joinRoom, leaveRoom } from '../socket/socketService';
import { 
  ChefHat, 
  Clock, 
  Check, 
  Flame, 
  Utensils, 
  AlertCircle,
  Play
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function KitchenDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchActiveOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/orders');
      // Filter out completed and cancelled orders for kitchen view
      const active = response.data.data.filter(
        (o) => ['pending', 'accepted', 'preparing', 'ready'].includes(o.orderStatus)
      );
      setOrders(active);
    } catch (err) {
      console.error('Error fetching kitchen orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveOrders();

    // Socket subscription
    const socket = initSocket();
    joinRoom('kitchen');

    // Handle live new order tickets
    socket.on('newOrder', (newOrder) => {
      console.log('Kitchen Received New Order:', newOrder);
      setOrders((prev) => [newOrder, ...prev]);
    });

    // Handle live status updates
    socket.on('orderUpdate', (updatedOrder) => {
      setOrders((prev) => {
        // If order was delivered or cancelled, remove it from active kitchen queue
        if (['delivered', 'out_for_delivery', 'cancelled'].includes(updatedOrder.orderStatus)) {
          return prev.filter((o) => o._id !== updatedOrder._id);
        }

        // Otherwise update its place
        return prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o));
      });
    });

    return () => {
      leaveRoom('kitchen');
      socket.off('newOrder');
      socket.off('orderUpdate');
    };
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    setActionLoading(true);
    try {
      const response = await api.patch(`/orders/${orderId}/status`, {
        status: newStatus,
        note: `Status set to ${newStatus} in kitchen`,
      });
      if (response.data.success) {
        // State updates are handled automatically by Socket orderUpdate broadcast, but fallback local sync:
        setOrders((prev) => {
          if (newStatus === 'ready') {
            // chef is done, keep in queue or remove depending on delivery logic (let's keep for ready state)
            return prev.map((o) => o._id === orderId ? response.data.data : o);
          }
          return prev.map((o) => o._id === orderId ? response.data.data : o);
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
          <ChefHat className="h-8 w-8 mr-2 text-brand-655" />
          <span>Chef Kitchen Queue</span>
        </h1>
        <span className="bg-brand-500 text-slate-900 text-xs px-3 py-1 rounded-full font-bold">
          Active: {orders.length} Tickets
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-150 shadow-sm space-y-4">
          <ChefHat className="h-16 w-16 text-slate-300 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900 font-sans">No Active Kitchen Orders</h2>
          <p className="text-slate-500 text-sm">
            Everything is cooked! Hang tight for new customer tickets to fly in.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {orders.map((order) => {
            const timeStr = new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div
                key={order._id}
                className={`bg-white rounded-2xl border p-6 flex flex-col justify-between shadow-xs transition-all ${
                  order.orderStatus === 'pending'
                    ? 'border-l-8 border-l-amber-500 border-slate-200 bg-amber-50/10'
                    : order.orderStatus === 'accepted'
                    ? 'border-l-8 border-l-blue-500 border-slate-200'
                    : order.orderStatus === 'preparing'
                    ? 'border-l-8 border-l-purple-500 border-slate-200 bg-purple-50/5'
                    : 'border-l-8 border-l-emerald-500 border-slate-200'
                }`}
              >
                {/* Header info */}
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Ticket ID</span>
                      <span className="font-extrabold text-slate-900 text-sm block">#{order._id.substring(18).toUpperCase()}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-slate-500 flex items-center">
                        <Clock className="h-3.5 w-3.5 mr-1" />
                        {timeStr}
                      </span>
                      <span className={`text-[10px] font-bold uppercase mt-1 px-2 py-0.5 rounded-md ${
                        order.orderStatus === 'pending'
                          ? 'bg-amber-50 text-amber-600'
                          : order.orderStatus === 'accepted'
                          ? 'bg-blue-50 text-blue-600'
                          : order.orderStatus === 'preparing'
                          ? 'bg-purple-50 text-purple-600'
                          : 'bg-emerald-50 text-emerald-600'
                      }`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>

                  {/* Items Ordered */}
                  <div className="space-y-3.5 py-4 border-t border-b border-slate-100">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Ordered Items</h4>
                    <ul className="space-y-2">
                      {order.items.map((item) => (
                        <li key={item._id} className="flex justify-between text-xs">
                          <span className="text-slate-800 font-bold flex items-center">
                            <span className="text-brand-700 mr-1.5 font-black">{item.quantity}x</span>
                            {item.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Status action button */}
                <div className="pt-5 mt-4">
                  {order.orderStatus === 'pending' && (
                    <button
                      onClick={() => handleUpdateStatus(order._id, 'accepted')}
                      disabled={actionLoading}
                      className="w-full flex items-center justify-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                    >
                      <Check className="h-4 w-4" />
                      <span>Accept Ticket</span>
                    </button>
                  )}
                  {order.orderStatus === 'accepted' && (
                    <button
                      onClick={() => handleUpdateStatus(order._id, 'preparing')}
                      disabled={actionLoading}
                      className="w-full flex items-center justify-center space-x-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Start Cooking</span>
                    </button>
                  )}
                  {order.orderStatus === 'preparing' && (
                    <button
                      onClick={() => handleUpdateStatus(order._id, 'ready')}
                      disabled={actionLoading}
                      className="w-full flex items-center justify-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                    >
                      <Flame className="h-4 w-4" />
                      <span>Finish & Pack</span>
                    </button>
                  )}
                  {order.orderStatus === 'ready' && (
                    <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl border border-emerald-200 text-center font-bold text-xs uppercase flex items-center justify-center space-x-2">
                      <Check className="h-4.5 w-4.5" />
                      <span>Waiting for Delivery Partner</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
