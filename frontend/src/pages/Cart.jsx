import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { 
  increaseQty, 
  decreaseQty, 
  removeFromCart, 
  applyCouponCode, 
  removeCouponCode, 
  clearCart 
} from '../features/cartSlice';
import api from '../services/api';
import { 
  Trash2, 
  Plus, 
  Minus, 
  Tag, 
  ArrowRight, 
  ShoppingBag, 
  Percent,
  X,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, appliedCoupon, subtotal, gst, deliveryCharge, discount, totalAmount } = useSelector(
    (state) => state.cart
  );
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');

    if (!couponInput) return;

    setCouponLoading(true);
    try {
      const response = await api.post('/coupons/validate', {
        code: couponInput,
        subtotal,
      });

      if (response.data.success) {
        // Apply to Redux state
        const { code, discountType, discountValue, minimumOrder, maximumDiscount } = response.data.data;
        dispatch(applyCouponCode({
          code,
          discountType,
          discountValue,
          minimumOrder,
          maximumDiscount,
        }));
        setCouponSuccess(`Coupon '${code}' applied successfully! Discount of ₹${response.data.data.discount}`);
        setCouponInput('');
      }
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCouponCode());
    setCouponSuccess('');
    setCouponError('');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 text-center flex-1 flex flex-col justify-center items-center">
        <ShoppingBag className="h-16 w-16 text-slate-350 mb-4" />
        <h2 className="text-2xl font-extrabold text-slate-900">Your Cart is Empty</h2>
        <p className="text-slate-500 mt-2 text-sm max-w-sm">
          Browse our delicious menu categories and add yummy items to get started!
        </p>
        <RouterLink
          to="/menu"
          className="mt-6 bg-brand-500 hover:bg-brand-450 text-slate-900 px-6 py-3 rounded-xl text-sm font-semibold transition-colors shadow-sm"
        >
          Explore Menu
        </RouterLink>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-8">
        Your Shopping Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.foodId}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-150 shadow-xs flex flex-col sm:flex-row items-center gap-4"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-20 w-20 rounded-xl object-cover shrink-0"
              />
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
                <span className="text-slate-550 text-xs mt-1 block">Price: ₹{item.price}</span>
              </div>

              {/* Quantity Changer */}
              <div className="flex items-center border border-slate-200 rounded-lg p-1 bg-slate-55 shrink-0">
                <button
                  onClick={() => dispatch(decreaseQty(item.foodId))}
                  className="h-8 w-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold text-slate-800">{item.quantity}</span>
                <button
                  onClick={() => dispatch(increaseQty(item.foodId))}
                  className="h-8 w-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Total Item Price */}
              <div className="text-slate-900 font-extrabold text-sm w-20 text-center sm:text-right shrink-0">
                ₹{item.price * item.quantity}
              </div>

              {/* Delete button */}
              <button
                onClick={() => dispatch(removeFromCart(item.foodId))}
                className="text-slate-400 hover:text-red-500 p-2 rounded-lg shrink-0 transition-colors"
                title="Remove item"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}

          <div className="flex justify-between items-center pt-2">
            <button
              onClick={() => dispatch(clearCart())}
              className="text-xs font-semibold text-red-500 hover:text-red-650"
            >
              Clear Entire Cart
            </button>
            <RouterLink to="/menu" className="text-xs font-semibold text-brand-655 hover:text-brand-500">
              + Add More Dishes
            </RouterLink>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-150 shadow-sm space-y-5">
            <h3 className="text-md font-bold text-slate-900 pb-3 border-b border-slate-100">Order Summary</h3>

            {/* Calculations */}
            <div className="space-y-3.5 text-sm text-slate-600">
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
                  {deliveryCharge > 0 ? `₹${deliveryCharge}` : <span className="text-emerald-500 font-bold uppercase text-[10px]">Free</span>}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold bg-emerald-50/50 p-2 rounded-lg">
                  <span className="flex items-center">
                    <Percent className="h-4 w-4 mr-1 shrink-0" />
                    <span>Discount</span>
                  </span>
                  <span>- ₹{discount}</span>
                </div>
              )}
              <hr className="border-slate-100 my-2" />
              <div className="flex justify-between text-base font-extrabold text-slate-900">
                <span>Total Amount</span>
                <span className="text-brand-700 text-lg">₹{totalAmount}</span>
              </div>
            </div>

            {/* Coupons Section */}
            <div className="border-t border-slate-100 pt-5">
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-brand-50 border border-brand-200 rounded-xl p-3">
                  <div className="flex items-center space-x-2">
                    <Tag className="h-4 w-4 text-brand-600" />
                    <div>
                      <span className="text-xs font-bold text-brand-850 uppercase">{appliedCoupon.code}</span>
                      <span className="text-[10px] text-brand-655 block">Coupon applied</span>
                    </div>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="text-slate-400 hover:text-slate-700 focus:outline-none"
                    title="Remove coupon"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-650 uppercase">Apply Promo Code</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. WELCOME100"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 p-2 border border-slate-200 rounded-lg text-sm focus:outline-none uppercase"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading || !couponInput}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 rounded-lg disabled:opacity-50 transition-colors"
                    >
                      Apply
                    </button>
                  </div>

                  {couponError && (
                    <div className="text-red-500 text-xs flex items-center space-x-1 mt-1 font-medium">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{couponError}</span>
                    </div>
                  )}

                  {couponSuccess && (
                    <div className="text-emerald-600 text-xs flex items-center space-x-1 mt-1 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{couponSuccess}</span>
                    </div>
                  )}
                </form>
              )}
            </div>

            {/* Checkout Action Button */}
            <div className="pt-2">
              <button
                onClick={() => navigate(isAuthenticated ? '/checkout' : '/login')}
                className="w-full bg-brand-500 hover:bg-brand-450 text-slate-900 font-bold py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center space-x-2 text-sm"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              {!isAuthenticated && (
                <p className="text-[10px] text-center text-slate-400 mt-2">
                  * You will need to log in to place an order
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
