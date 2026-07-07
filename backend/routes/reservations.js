import express from 'express';
import {
  checkAvailability,
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
  updateReservationStatus,
} from '../controllers/reservationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect); // All reservation endpoints are protected

router.get('/availability', checkAvailability);
router.post('/', createReservation);
router.get('/my', getMyReservations);
router.patch('/:id/cancel', cancelReservation);

// Admin-only endpoints
router.get('/', authorize('admin'), getAllReservations);
router.patch('/:id/status', authorize('admin'), updateReservationStatus);

export default router;
