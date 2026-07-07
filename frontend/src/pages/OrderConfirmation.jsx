import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { CheckCircle2, ChevronRight, ShoppingBag, Receipt, Calendar } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function OrderConfirmation() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;
      try {
        const response = await api.get(`/orders/${orderId}`);
        setOrder(response.data.data);
      } catch (err) {
        console.error('Error loading order confirmation detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  if (loading) return <LoadingSpinner />;
  if (!order) {
    return (
      <div className="text-center py-20 text-slate-500">
        Order confirmation reference not found.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1 flex flex-col justify-center">
      <div className="bg-white rounded-3xl border border-slate-150 p-6 sm:p-10 shadow-sm text-center space-y-6">
        {/* Success Header Icon */}
        <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-500 animate-bounce">
          <CheckCircle2 className="h-10 w-10 fill-current" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Order Placed Successfully!</h1>
          <p className="text-sm text-slate-500">
            Thank you for dining with Flavoria. Your order ticket is sent to Head Chef Mario.
          </p>
        </div>

        {/* Info Grid */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 text-left grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Order Ticket ID</span>
            <span className="font-extrabold text-slate-900 mt-1 block select-all">#{order._id}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Amount Paid</span>
            <span className="font-extrabold text-brand-700 mt-1 block">₹{order.totalAmount}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Payment Mode</span>
            <span className="font-bold text-slate-805 mt-1 block">{order.paymentMethod}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Payment Status</span>
            <span className={`font-bold mt-1 inline-block uppercase text-[10px] px-2 py-0.5 rounded-md ${
              order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-brand-50 text-brand-600'
            }`}>
              {order.paymentStatus}
            </span>
          </div>
        </div>

        {/* Address and Shipping */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 text-left text-xs space-y-2">
          <span className="text-slate-400 font-semibold uppercase block">Shipping Address</span>
          <span className="text-slate-750 block leading-relaxed font-medium">{order.deliveryAddress}</span>
        </div>

        {/* CTA Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 justify-center">
          <Link
            to={`/orders/${order._id}/track`}
            className="bg-slate-900 hover:bg-slate-850 text-white font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center space-x-2 shadow-md transition-colors"
          >
            <ShoppingBag className="h-4.5 w-4.5 text-brand-400" />
            <span>Track Order Real-Time</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            to="/my-orders"
            className="border border-slate-205 hover:bg-slate-55 text-slate-700 font-semibold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center space-x-2 transition-colors"
          >
            <Receipt className="h-4.5 w-4.5" />
            <span>Order History</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
