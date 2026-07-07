import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Please provide a coupon code'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: [true, 'Please specify discount type'],
    },
    discountValue: {
      type: Number,
      required: [true, 'Please specify discount value'],
      min: [0, 'Discount value must be positive'],
    },
    minimumOrder: {
      type: Number,
      default: 0,
      min: [0, 'Minimum order must be positive'],
    },
    maximumDiscount: {
      type: Number,
      default: 0, // 0 means no limit
    },
    expiryDate: {
      type: Date,
      required: [true, 'Please provide an expiry date'],
    },
    usageLimit: {
      type: Number,
      default: 100,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Coupon = mongoose.model('Coupon', couponSchema);
export default Coupon;
