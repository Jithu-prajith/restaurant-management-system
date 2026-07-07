import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { initSocket, joinRoom, leaveRoom } from '../socket/socketService';
import { 
  ChevronLeft, 
  MapPin, 
  User, 
  Clock, 
  Utensils, 
  Sparkles,
  Phone,
  CheckCircle2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const STEPS = [
  { status: 'pending', label: 'Order Placed', desc: 'Awaiting restaurant approval' },
  { status: 'accepted', label: 'Approved', desc: 'Order accepted by manager' },
  { status: 'preparing', label: 'Preparing', desc: 'Chef Mario is cooking your food' },
  { status: 'ready', label: 'Ready', desc: 'Packed and waiting for delivery partner' },
  { status: 'out_for_delivery', label: 'Out for Delivery', desc: 'Partner heading to your location' },
  { status: 'delivered', label: 'Delivered', desc: 'Enjoy your delicious meal!' },
];

export default function OrderTracking() {
  const { id } = useParams();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch initial order details
  const fetchOrder = async () => {
    try {
      const response = await api.get(`/orders/${id}`);
      setOrder(response.data.data);
    } catch (err) {
      console.error('Error fetching order details for tracking:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();

    // Socket.io initialization & Subscription
    const socket = initSocket();
    const roomName = `order_${id}`;
    joinRoom(roomName);

    // Listen for real-time order update events
    socket.on('orderUpdate', (updatedOrder) => {
      console.log('Real-Time Order Update Received:', updatedOrder);
      if (updatedOrder._id === id) {
        setOrder(updatedOrder);
      }
    });

    // Clean up
    return () => {
      leaveRoom(roomName);
      socket.off('orderUpdate');
    };
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!order) return <div className="text-center py-20 text-slate-500">Order not found</div>;

  // Determine current active step index
  const activeIndex = STEPS.findIndex((s) => s.status === order.orderStatus);

  // Check if order is cancelled
  const isCancelled = order.orderStatus === 'cancelled';

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <Link to="/my-orders" className="inline-flex items-center text-slate-500 hover:text-slate-900 font-semibold text-sm">
          <ChevronLeft className="h-4 w-4 mr-1" />
          <span>My Orders</span>
        </Link>
        <span className="text-xs text-slate-400 font-medium">Ticket ID: #{order._id}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Live Timeline Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-150 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <Sparkles className="h-5 w-5 mr-2 text-brand-500" />
                <span>Live Tracking Timeline</span>
              </h2>
              {isCancelled && (
                <span className="bg-red-50 text-red-500 font-bold px-3 py-1 rounded-full text-xs uppercase border border-red-200">
                  Order Cancelled
                </span>
              )}
            </div>

            {/* Timeline Graphic */}
            {!isCancelled ? (
              <div className="relative pl-8 space-y-8 before:content-[''] before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
                {STEPS.map((step, idx) => {
                  const isCompleted = idx < activeIndex;
                  const isActive = idx === activeIndex;
                  const isPending = idx > activeIndex;

                  // Find match in order history list to print execution timestamp
                  const historyMatch = order.statusHistory?.find((h) => h.status === step.status);

                  return (
                    <div key={step.status} className="relative flex flex-col items-start text-xs">
                      {/* Node Dot indicator */}
                      <span className={`absolute -left-[27px] top-1.5 h-[12px] w-[12px] rounded-full ring-4 ${
                        isCompleted
                          ? 'bg-emerald-500 ring-emerald-100'
                          : isActive
                          ? 'bg-brand-500 ring-brand-100 animate-pulse'
                          : 'bg-slate-350 ring-slate-100'
                      }`}></span>

                      <div className="flex justify-between w-full items-start">
                        <div>
                          <h4 className={`font-bold text-sm ${
                            isCompleted ? 'text-emerald-700' : isActive ? 'text-brand-655' : 'text-slate-500'
                          }`}>
                            {step.label}
                          </h4>
                          <p className="text-slate-400 text-[11px] mt-0.5">{step.desc}</p>
                        </div>
                        {historyMatch && (
                          <span className="text-[10px] text-slate-400 shrink-0 font-medium ml-2">
                            {new Date(historyMatch.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-slate-600">
                <p className="text-sm font-semibold text-red-700">This order has been cancelled.</p>
                {order.statusHistory?.length > 0 && (
                  <p className="text-xs text-red-500 mt-2 italic">
                    Reason: {order.statusHistory[order.statusHistory.length - 1].note}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Order Details Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm space-y-5">
            <h3 className="text-md font-bold text-slate-900 pb-3 border-b border-slate-100">Order Information</h3>

            {/* Delivery address */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide flex items-center">
                <MapPin className="h-4 w-4 mr-1 text-slate-500" />
                <span>Delivery Address</span>
              </span>
              <p className="text-slate-655 text-xs leading-relaxed font-medium">{order.deliveryAddress}</p>
            </div>

            {/* Staff Assigned Section */}
            {(order.assignedChef || order.assignedDeliveryPartner) && (
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Assigned Personnel</h4>
                {order.assignedChef && (
                  <div className="flex items-center space-x-2 text-xs">
                    <Utensils className="h-4 w-4 text-brand-600 shrink-0" />
                    <div>
                      <span className="text-slate-500">Kitchen Chef:</span>
                      <span className="font-bold text-slate-800 ml-1">{order.assignedChef.name}</span>
                    </div>
                  </div>
                )}
                {order.assignedDeliveryPartner && (
                  <div className="flex items-center space-x-2 text-xs">
                    <User className="h-4 w-4 text-brand-600 shrink-0" />
                    <div>
                      <span className="text-slate-500">Delivery Driver:</span>
                      <span className="font-bold text-slate-800 ml-1">{order.assignedDeliveryPartner.name}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Items Summary list */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Items Invoice</h4>
              <div className="space-y-2.5">
                {order.items?.map((item) => (
                  <div key={item._id} className="flex justify-between items-center text-xs">
                    <span className="text-slate-655 font-medium truncate max-w-xs">{item.name} x {item.quantity}</span>
                    <span className="text-slate-800 font-bold">₹{item.price * item.quantity}</span>
                  </div>
                ))}
                <hr className="border-slate-100 my-2" />
                <div className="flex justify-between font-extrabold text-xs text-slate-900">
                  <span>Paid total</span>
                  <span className="text-brand-700">₹{order.totalAmount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
