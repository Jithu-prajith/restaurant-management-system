import Review from '../models/Review.js';
import Order from '../models/Order.js';

// @desc    Create a new review
// @route   POST /api/foods/:id/reviews
// @access  Private
export const createReview = async (req, res) => {
  try {
    const { rating, comment, orderId } = req.body;
    const foodId = req.params.id;

    if (!rating || !comment || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide rating, comment, and verified orderId',
      });
    }

    // 1. Verify that the order exists, belongs to the user, and is 'delivered'
    const order = await Order.findOne({
      _id: orderId,
      userId: req.user._id,
      orderStatus: 'delivered',
    });

    if (!order) {
      return res.status(400).json({
        success: false,
        message: 'You can only review items from completed (delivered) orders',
      });
    }

    // 2. Verify that the food item is part of the order items
    const hasItem = order.items.some((item) => item.foodId.toString() === foodId);
    if (!hasItem) {
      return res.status(400).json({
        success: false,
        message: 'This food item was not found in the specified order',
      });
    }

    // 3. Check for existing review by this user on this food for this order
    const existingReview = await Review.findOne({
      userId: req.user._id,
      orderId,
      foodId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this item for this order',
      });
    }

    const review = await Review.create({
      userId: req.user._id,
      foodId,
      orderId,
      rating: Number(rating),
      comment,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get reviews for a specific food item
// @route   GET /api/foods/:id/reviews
// @access  Public
export const getFoodReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ foodId: req.params.id })
      .populate('userId', 'name avatar')
      .sort('-createdAt');

    res.json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    // Ownership check (only user who wrote it or admin)
    if (review.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review',
      });
    }

    await Review.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
