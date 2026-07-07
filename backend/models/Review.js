import mongoose from 'mongoose';
import Food from './Food.js';

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    foodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food',
      required: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating between 1 and 5'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Please provide a review comment'],
      trim: true,
    },
    images: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate reviews from the same user for the same order and food item
reviewSchema.index({ userId: 1, orderId: 1, foodId: 1 }, { unique: true });

// Static method to get average rating and update Food document
reviewSchema.statics.calculateAverageRating = async function (foodId) {
  const stats = await this.aggregate([
    {
      $match: { foodId: foodId },
    },
    {
      $group: {
        _id: '$foodId',
        nRatings: { $sum: 1 },
        avgRating: { $avg: '$rating' },
      },
    },
  ]);

  if (stats.length > 0) {
    await Food.findByIdAndUpdate(foodId, {
      rating: parseFloat(stats[0].avgRating.toFixed(1)),
      reviewCount: stats[0].nRatings,
    });
  } else {
    await Food.findByIdAndUpdate(foodId, {
      rating: 0,
      reviewCount: 0,
    });
  }
};

// Call calculateAverageRating after save
reviewSchema.post('save', async function () {
  await this.constructor.calculateAverageRating(this.foodId);
});

// Call calculateAverageRating before delete
reviewSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    await doc.constructor.calculateAverageRating(doc.foodId);
  }
});
const Review = mongoose.model('Review', reviewSchema);
export default Review;
