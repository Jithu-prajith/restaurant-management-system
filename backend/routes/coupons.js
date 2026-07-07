import express from 'express';
import {
  createCoupon,
  getAllCoupons,
  validateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect); // Require login for coupon actions

// Customer checkout coupon check
router.post('/validate', validateCoupon);

// Admin configuration
router.post('/', authorize('admin'), createCoupon);
router.get('/', authorize('admin'), getAllCoupons);
router.delete('/:id', authorize('admin'), deleteCoupon);

export default router;
