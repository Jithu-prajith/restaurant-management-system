import express from 'express';
import {
  createReview,
  getFoodReviews,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public: View reviews for a food item
router.get('/foods/:id/reviews', getFoodReviews);

// Private: Post and delete reviews
router.post('/foods/:id/reviews', protect, createReview);
router.delete('/:id', protect, deleteReview);

export default router;
