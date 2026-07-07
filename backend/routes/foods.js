import express from 'express';
import {
  getAllFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
  toggleAvailability,
} from '../controllers/foodController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getAllFoods);
router.get('/:id', getFoodById);

// Protected routes (Admin only for full CRUD, Admin/Chef for availability toggles)
router.post('/', protect, authorize('admin'), createFood);
router.put('/:id', protect, authorize('admin'), updateFood);
router.delete('/:id', protect, authorize('admin'), deleteFood);
router.patch('/:id/availability', protect, authorize('admin', 'chef'), toggleAvailability);

export default router;
