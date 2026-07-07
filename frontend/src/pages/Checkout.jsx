import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearCart } from '../features/cartSlice';
import api from '../services/api';
import { 
  MapPin, 
  CreditCard, 
  ShoppingBag, 
  AlertCircle, 
  CheckCircle2, 
  Loader2 
} from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI / Google Pay / PhonePe', description: 'Simulated UPI transfer' },
  { id: 'Credit Card', label: 'Credit Card', description: 'Simulated Visa/Mastercard transaction' },
  { id: 'Debit Card', label: 'Debit Card', description: 'Simulated ATM Card transaction' },
  { id: 'Net Banking', label: 'Net Banking', description: 'Simulated online banking redirect' },
  { id: 'Cash on Delivery', label: 'Cash on Delivery (CoD)', description: 'Pay cash to our delivery agent' },
];

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, appliedCoupon, subtotal, gst, deliveryCharge, discount, totalAmount } = useSelector(
    (state) => state.cart
  );
  const { user } = useSelector((state) => state.auth);

  const [address, setAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  const [loading, setLoading] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentStep, setPaymentStep] = useState(0); // 0 = processing, 1 = success, 2 = failed
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Your cart is empty');
      return;
    }
    if (!address.trim()) {
      setErrorMsg('Please specify a delivery address');
      return;
    }

    setLoading(true);

    if (paymentMethod !== 'Cash on Delivery') {
      // Simulate Payment Gateway Overlay first
      setPaymentModalOpen(true);
      setPaymentStep(0);
      
      // Step 1: Simulate payment processing (2.5 seconds)
      setTimeout(async () => {
        try {
          // Send creation request to backend
          const response = await api.post('/orders', {
            items,
            deliveryAddress: address,
            couponCode: appliedCoupon?.code || '',
            paymentMethod,
          });

          if (response.data.success) {
            setPaymentStep(1); // payment success
            dispatch(clearCart()); // Clear local state
            setTimeout(() => {
              setPaymentModalOpen(false);
              navigate(`/order-confirmation?orderId=${response.data.data._id}`);
            }, 1800);
          } else {
            setPaymentStep(2); // failed
          }
        } catch (err) {
          console.error(err);
          setPaymentStep(2);
        } finally {
          setLoading(false);
        }
      }, 2500);

    } else {
      // Cash on Delivery - direct order creation
      try {
        const response = await api.post('/orders', {
          items,
          deliveryAddress: address,
          couponCode: appliedCoupon?.code || '',
          paymentMethod,
        });

        if (response.data.success) {
          dispatch(clearCart());
          navigate(`/order-confirmation?orderId=${response.data.data._id}`);
        }
      } catch (err) {
        setErrorMsg(err.response?.data?.message || 'Failed to place order');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1 relative">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-8">
        Delivery & Checkout
      </h1>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Details */}
        <div className="lg:col-span-2 space-y-6">
          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
              <span className="text-sm text-red-750 font-medium">{errorMsg}</span>
            </div>
          )}

          {/* Shipping Address */}
          <div className="bg-white rounded-2xl p-6 border border-slate-150 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <MapPin className="h-5 w-5 text-slate-700" />
              <h2 className="text-md font-bold text-slate-900">Delivery Address</h2>
            </div>
            <div>
              <label htmlFor="address" className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Street Address <span className="text-red-500">*</span>
              </label>
              <textarea
                id="address"
                rows={3}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Apartment/Street, Area name, Landmark, City name"
                className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-2xl p-6 border border-slate-150 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <CreditCard className="h-5 w-5 text-slate-700" />
              <h2 className="text-md font-bold text-slate-900">Payment Option</h2>
            </div>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={`flex items-start p-4 border rounded-xl cursor-pointer transition-all ${
                    paymentMethod === method.id
                      ? 'border-brand-500 bg-brand-50/20'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                    className="mt-1 h-4 w-4 text-brand-500 focus:ring-brand-500"
                  />
                  <div className="ml-3">
                    <span className="block text-sm font-bold text-slate-900">{method.label}</span>
                    <span className="block text-xs text-slate-500 mt-0.5">{method.description}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Side Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-150 shadow-sm space-y-5">
            <h3 className="text-md font-bold text-slate-900 pb-3 border-b border-slate-100 flex justify-between items-center">
              <span>Review Items</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] text-slate-600 font-bold uppercase">{items.length} items</span>
            </h3>

            {/* Micro List */}
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.foodId} className="flex justify-between items-center text-xs">
                  <div className="flex-1 min-w-0 pr-2">
                    <span className="font-bold text-slate-900 block truncate">{item.name}</span>
                    <span className="text-slate-500 text-[10px]">Qty: {item.quantity} x ₹{item.price}</span>
                  </div>
                  <span className="font-bold text-slate-700">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <hr className="border-slate-100" />

            {/* Totals */}
            <div className="space-y-3.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-900 font-medium">₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span className="text-slate-900 font-medium">₹{gst}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charge</span>
                <span className="text-slate-900 font-medium">
                  {deliveryCharge > 0 ? `₹${deliveryCharge}` : <span className="text-emerald-500 font-bold uppercase text-[9px]">Free</span>}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold bg-emerald-50/50 p-2 rounded-lg">
                  <span>Promo Applied ({appliedCoupon?.code})</span>
                  <span>- ₹{discount}</span>
                </div>
              )}
              <hr className="border-slate-100 my-2" />
              <div className="flex justify-between text-sm font-extrabold text-slate-900">
                <span>Final Payable</span>
                <span className="text-brand-700 text-base">₹{totalAmount}</span>
              </div>
            </div>

            {/* Place Order Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-500 hover:bg-brand-450 text-slate-900 font-bold py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4.5 w-4.5" />
                    <span>Place Order (₹{totalAmount})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Simulated Payment Gateway Overlay Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border border-slate-100 animate-slide-up">
            {paymentStep === 0 && (
              <div className="space-y-4">
                <Loader2 className="h-12 w-12 text-brand-500 animate-spin mx-auto" />
                <h3 className="text-lg font-bold text-slate-900">Securing Payment...</h3>
                <p className="text-xs text-slate-500">
                  Redirecting to bank servers. Please do not close this window or hit back button.
                </p>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 mt-2 text-xs">
                  <span className="text-slate-500 font-semibold uppercase block">Amount Payable</span>
                  <span className="text-base font-extrabold text-slate-900 mt-0.5 block">₹{totalAmount}</span>
                </div>
              </div>
            )}

            {paymentStep === 1 && (
              <div className="space-y-4 animate-fade-in">
                <div className="h-12 w-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                  <CheckCircle2 className="h-8 w-8 fill-current" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Payment Successful!</h3>
                <p className="text-xs text-emerald-600 font-semibold uppercase">Simulated Transaction Cleared</p>
                <p className="text-xs text-slate-400">
                  Creating order ticket and loading confirmation screen.
                </p>
              </div>
            )}

            {paymentStep === 2 && (
              <div className="space-y-4 animate-fade-in">
                <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-500">
                  <AlertCircle className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Transaction Failed</h3>
                <p className="text-xs text-red-600 font-semibold uppercase">Simulation Aborted</p>
                <button
                  onClick={() => setPaymentModalOpen(false)}
                  className="mt-4 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-4 rounded-xl text-xs"
                >
                  Close & Retry
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
