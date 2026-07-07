import express from 'express';
import {
  createTable,
  getAllTables,
  updateTable,
  deleteTable,
} from '../controllers/tableController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Public / Authenticated: List tables
router.get('/', getAllTables);

// Admin-only CRUD configuration
router.post('/', protect, authorize('admin'), createTable);
router.put('/:id', protect, authorize('admin'), updateTable);
router.delete('/:id', protect, authorize('admin'), deleteTable);

export default router;
