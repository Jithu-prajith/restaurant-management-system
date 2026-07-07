import { createSlice } from '@reduxjs/toolkit';

const loadCartState = () => {
  try {
    const serialized = localStorage.getItem('cart');
    if (serialized === null) {
      return {
        items: [],
        appliedCoupon: null,
        subtotal: 0,
        gst: 0,
        deliveryCharge: 0,
        discount: 0,
        totalAmount: 0,
      };
    }
    return JSON.parse(serialized);
  } catch (err) {
    return {
      items: [],
      appliedCoupon: null,
      subtotal: 0,
      gst: 0,
      deliveryCharge: 0,
      discount: 0,
      totalAmount: 0,
    };
  }
};

const saveCartState = (state) => {
  try {
    localStorage.setItem('cart', JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save cart state to localStorage', err);
  }
};

const calculateTotals = (state) => {
  // 1. Calculate subtotal
  state.subtotal = state.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // 2. Calculate Coupon discount
  let discountAmount = 0;
  if (state.appliedCoupon) {
    const { discountType, discountValue, minimumOrder, maximumDiscount } = state.appliedCoupon;

    if (state.subtotal >= minimumOrder) {
      if (discountType === 'percentage') {
        discountAmount = (state.subtotal * discountValue) / 100;
        if (maximumDiscount > 0 && discountAmount > maximumDiscount) {
          discountAmount = maximumDiscount;
        }
      } else {
        discountAmount = discountValue;
      }
    } else {
      // Minimum order not met anymore, void coupon
      state.appliedCoupon = null;
    }
  }
  state.discount = parseFloat(discountAmount.toFixed(2));

  // 3. GST (5%)
  state.gst = parseFloat((state.subtotal * 0.05).toFixed(2));

  // 4. Delivery Charge (Flat ₹40, free if subtotal > ₹500)
  state.deliveryCharge = state.subtotal > 0 && state.subtotal < 500 ? 40 : 0;

  // 5. Total Amount
  const computed = state.subtotal + state.gst + state.deliveryCharge - state.discount;
  state.totalAmount = parseFloat(Math.max(0, computed).toFixed(2));
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCartState(),
  reducers: {
    addToCart: (state, action) => {
      const { foodId, name, price, image } = action.payload;
      const existing = state.items.find((item) => item.foodId === foodId);

      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ foodId, name, price, image, quantity: 1 });
      }

      calculateTotals(state);
      saveCartState(state);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.foodId !== action.payload);
      calculateTotals(state);
      saveCartState(state);
    },
    increaseQty: (state, action) => {
      const item = state.items.find((item) => item.foodId === action.payload);
      if (item) {
        item.quantity += 1;
      }
      calculateTotals(state);
      saveCartState(state);
    },
    decreaseQty: (state, action) => {
      const item = state.items.find((item) => item.foodId === action.payload);
      if (item) {
        item.quantity -= 1;
        if (item.quantity <= 0) {
          state.items = state.items.filter((i) => i.foodId !== action.payload);
        }
      }
      calculateTotals(state);
      saveCartState(state);
    },
    applyCouponCode: (state, action) => {
      state.appliedCoupon = action.payload; // Contains code, discountType, discountValue, minimumOrder, maximumDiscount
      calculateTotals(state);
      saveCartState(state);
    },
    removeCouponCode: (state) => {
      state.appliedCoupon = null;
      calculateTotals(state);
      saveCartState(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.appliedCoupon = null;
      state.subtotal = 0;
      state.gst = 0;
      state.deliveryCharge = 0;
      state.discount = 0;
      state.totalAmount = 0;
      saveCartState(state);
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  increaseQty,
  decreaseQty,
  applyCouponCode,
  removeCouponCode,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
