import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useSelector } from 'react-redux';
import { initSocket, joinRoom, leaveRoom } from '../socket/socketService';
import { 
  Truck, 
  MapPin, 
  Phone, 
  User, 
  Check, 
  ClipboardCheck, 
  Navigation,
  Loader2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DeliveryDashboard() {
  const { user } = useSelector((state) => state.auth);
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/orders');
      setOrders(response.data.data);
    } catch (err) {
      console.error('Error loading delivery dashboard orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Socket listeners
    const socket = initSocket();
    joinRoom('delivery');

    socket.on('orderUpdate', (updatedOrder) => {
      setOrders((prev) => prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o)));
    });

    socket.on('newOrder', (newOrder) => {
      setOrders((prev) => [newOrder, ...prev]);
    });

    return () => {
      leaveRoom('delivery');
      socket.off('orderUpdate');
      socket.off('newOrder');
    };
  }, []);

  const handleAssignDelivery = async (orderId) => {
    setActionLoading(true);
    try {
      const response = await api.patch(`/orders/${orderId}/assign`, {
        deliveryId: user._id,
      });

      if (response.data.success) {
        // also set status to out_for_delivery immediately or keep ready for pickup. Let's update local state:
        setOrders((prev) => prev.map((o) => (o._id === orderId ? response.data.data : o)));
        alert('Order assigned to you. Head to kitchen for pickup!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setActionLoading(true);
    try {
      const response = await api.patch(`/orders/${orderId}/status`, {
        status: newStatus,
        note: `Order status set to ${newStatus} by Delivery Partner ${user.name}`,
      });
      if (response.data.success) {
        setOrders((prev) => prev.map((o) => (o._id === orderId ? response.data.data : o)));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  // Filter available (ready orders without assigned driver)
  const availableDeliveries = orders.filter(
    (o) => o.orderStatus === 'ready' && !o.assignedDeliveryPartner
  );

  // Filter assigned active deliveries (assigned to current user and out_for_delivery/ready)
  const myActiveDeliveries = orders.filter(
    (o) => o.assignedDeliveryPartner?._id === user._id && 
    ['ready', 'out_for_delivery'].includes(o.orderStatus)
  );

  // Delivered History
  const myCompletedDeliveries = orders.filter(
    (o) => o.assignedDeliveryPartner?._id === user._id && o.orderStatus === 'delivered'
  );

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
          <Truck className="h-8 w-8 mr-2 text-brand-655" />
          <span>Delivery Partner Portal</span>
        </h1>
        <div className="text-slate-550 text-sm font-semibold">
          Agent: <span className="text-slate-900">{user.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Active Deliveries */}
        <div className="space-y-6">
          <div className="border-b border-slate-205 pb-3">
            <h2 className="text-lg font-bold text-slate-900">Your Active Shipments ({myActiveDeliveries.length})</h2>
          </div>

          {myActiveDeliveries.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center text-slate-400 border border-slate-150">
              No active shipments. Assign one from the availability queue!
            </div>
          ) : (
            <div className="space-y-4">
              {myActiveDeliveries.map((order) => (
                <div key={order._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Shipment Ticket</span>
                      <span className="font-extrabold text-slate-900 text-sm">#{order._id.substring(18).toUpperCase()}</span>
                    </div>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                      order.orderStatus === 'ready' ? 'bg-amber-50 text-amber-600' : 'bg-cyan-50 text-cyan-600'
                    }`}>
                      {order.orderStatus === 'ready' ? 'Ready for Pickup' : 'Out for Delivery'}
                    </span>
                  </div>

                  {/* Customer Information */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 text-xs space-y-2">
                    <div className="flex items-center text-slate-800 font-bold">
                      <User className="h-4 w-4 mr-2 text-slate-400" />
                      <span>{order.userId?.name || 'Customer'}</span>
                    </div>
                    <div className="flex items-center text-slate-600">
                      <Phone className="h-3.5 w-3.5 mr-2 text-slate-400" />
                      <span>{order.userId?.phone || 'No phone'}</span>
                    </div>
                    <div className="flex items-start text-slate-600">
                      <MapPin className="h-3.5 w-3.5 mr-2 text-slate-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{order.deliveryAddress}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {order.orderStatus === 'ready' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'out_for_delivery')}
                        disabled={actionLoading}
                        className="w-full flex items-center justify-center space-x-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition-colors"
                      >
                        <Navigation className="h-4 w-4" />
                        <span>Picked Up (Start Journey)</span>
                      </button>
                    )}
                    {order.orderStatus === 'out_for_delivery' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'delivered')}
                        disabled={actionLoading}
                        className="w-full flex items-center justify-center space-x-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors"
                      >
                        <ClipboardCheck className="h-4.5 w-4.5" />
                        <span>Mark Delivered</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Available Jobs & History */}
        <div className="space-y-8">
          {/* Job Pool */}
          <div className="space-y-4">
            <div className="border-b border-slate-205 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Available Pickups ({availableDeliveries.length})</h2>
            </div>

            {availableDeliveries.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center text-slate-450 border border-slate-150">
                No orders ready for pickup at the moment.
              </div>
            ) : (
              <div className="space-y-4">
                {availableDeliveries.map((order) => (
                  <div key={order._id} className="bg-brand-50/10 rounded-2xl border border-brand-200 p-5 shadow-xs space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-extrabold text-slate-900 text-sm">#{order._id.substring(18).toUpperCase()}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Value: ₹{order.totalAmount}</span>
                      </div>
                      <button
                        onClick={() => handleAssignDelivery(order._id)}
                        disabled={actionLoading}
                        className="bg-brand-500 hover:bg-brand-450 text-slate-900 font-bold py-1.5 px-3 rounded-lg text-[10px] uppercase transition-colors"
                      >
                        Self-Assign Job
                      </button>
                    </div>
                    <div className="flex items-start text-xs text-slate-600">
                      <MapPin className="h-4 w-4 mr-2 text-slate-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{order.deliveryAddress}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* History */}
          <div className="space-y-4">
            <div className="border-b border-slate-205 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Your Delivery History ({myCompletedDeliveries.length})</h2>
            </div>
            {myCompletedDeliveries.length === 0 ? (
              <div className="text-slate-400 text-xs">No completed drop-offs yet.</div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {myCompletedDeliveries.map((order) => (
                  <div key={order._id} className="bg-white rounded-xl border border-slate-150 p-3.5 text-xs flex justify-between items-center">
                    <div>
                      <span className="font-bold text-slate-800">#{order._id.substring(18).toUpperCase()}</span>
                      <span className="text-slate-400 block text-[10px]">Delivered successfully</span>
                    </div>
                    <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-bold uppercase text-[9px]">Delivered</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
