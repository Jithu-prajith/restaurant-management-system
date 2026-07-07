import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../features/cartSlice';
import api from '../services/api';
import { 
  Star, 
  Clock, 
  Utensils, 
  ShoppingBag, 
  ChevronLeft, 
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Send
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function FoodDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  
  const [food, setFood] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [eligibleOrders, setEligibleOrders] = useState([]); // Orders containing this food and delivered
  
  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [reviewSubmitLoading, setReviewSubmitLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [addedItemName, setAddedItemName] = useState('');

  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const fetchFoodAndReviews = async () => {
    try {
      setLoading(true);
      const foodRes = await api.get(`/foods/${id}`);
      setFood(foodRes.data.data);

      const reviewsRes = await api.get(`/foods/${id}/reviews`);
      setReviews(reviewsRes.data.data);

      // If logged in as customer, fetch delivered orders to check review eligibility
      if (isAuthenticated && user?.role === 'customer') {
        const ordersRes = await api.get('/orders/my');
        const completed = ordersRes.data.data.filter(
          (o) => o.orderStatus === 'delivered' &&
          o.items.some((item) => item.foodId === id)
        );
        setEligibleOrders(completed);
        if (completed.length > 0) {
          setSelectedOrderId(completed[0]._id);
        }
      }
    } catch (err) {
      console.error('Error fetching food details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFoodAndReviews();
  }, [id, isAuthenticated, user]);

  const handleAddToCart = () => {
    if (!food) return;
    for (let i = 0; i < quantity; i++) {
      dispatch(addToCart({
        foodId: food._id,
        name: food.name,
        price: food.price,
        image: food.image
      }));
    }
    setAddedItemName(`${quantity} x ${food.name}`);
    setTimeout(() => setAddedItemName(''), 2000);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!comment) {
      setReviewError('Review comment cannot be empty');
      return;
    }
    if (!selectedOrderId) {
      setReviewError('Please select a verified order containing this dish');
      return;
    }

    setReviewSubmitLoading(true);
    try {
      const response = await api.post(`/foods/${id}/reviews`, {
        rating,
        comment,
        orderId: selectedOrderId
      });
      if (response.data.success) {
        setReviewSuccess('Thank you! Review posted successfully.');
        setComment('');
        // Reload details to get recalculated rating and review list
        fetchFoodAndReviews();
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewSubmitLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!food) return <div className="text-center py-20 text-slate-500">Dish not found</div>;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      {/* Back button */}
      <Link to="/menu" className="inline-flex items-center text-slate-500 hover:text-slate-900 font-semibold mb-6 text-sm">
        <ChevronLeft className="h-4 w-4 mr-1" />
        <span>Back to Menu</span>
      </Link>

      <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-150 grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
        {/* Food Image */}
        <div className="relative rounded-2xl overflow-hidden h-[300px] sm:h-[450px]">
          <img src={food.image} alt={food.name} className="w-full h-full object-cover" />
          <span className={`absolute top-4 left-4 px-3 py-1 text-xs font-bold tracking-wide uppercase rounded-md text-white ${food.foodType === 'Veg' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
            {food.foodType}
          </span>
        </div>

        {/* Food Metadata */}
        <div className="flex flex-col justify-center space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-3 py-1 rounded-full">{food.category}</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3">{food.name}</h1>
            <div className="flex items-center space-x-4 mt-3">
              <div className="flex items-center text-brand-500 font-bold">
                <Star className="h-5 w-5 fill-current mr-1" />
                <span>{food.rating} ({food.reviewCount} reviews)</span>
              </div>
              <span className="text-slate-300">|</span>
              <div className="flex items-center text-slate-500 text-sm">
                <Clock className="h-4 w-4 mr-1" />
                <span>Prep: {food.preparationTime} mins</span>
              </div>
            </div>
          </div>

          <p className="text-slate-600 leading-relaxed text-sm">{food.description}</p>

          <div className="border-t border-b border-slate-100 py-6">
            <span className="text-slate-400 text-xs uppercase font-semibold">Total Price</span>
            <div className="text-4xl font-black text-brand-700 mt-1">₹{food.price}</div>
          </div>

          {/* Add to Cart Actions */}
          {food.availability ? (
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center border border-slate-200 rounded-xl bg-slate-55 p-1 w-full sm:w-32 justify-between">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="h-9 w-9 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  -
                </button>
                <span className="font-bold text-sm text-slate-800">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="h-9 w-9 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  +
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-brand-500 hover:bg-brand-450 text-slate-900 font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center space-x-2 text-sm shadow-md"
              >
                <ShoppingBag className="h-5 w-5" />
                <span>Add {quantity} Item{quantity > 1 ? 's' : ''} to Cart</span>
              </button>
            </div>
          ) : (
            <div className="bg-red-50 text-red-500 border border-red-200 rounded-xl p-4 text-center font-bold text-sm uppercase">
              Sold Out - This item is currently unavailable
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Reviews List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
            <MessageSquare className="h-5 w-5 text-slate-700" />
            <h2 className="text-xl font-bold text-slate-900">Customer Feedback</h2>
          </div>

          {reviews.length === 0 ? (
            <div className="text-slate-400 py-6 text-sm">No reviews yet. Be the first to share your experience!</div>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r._id} className="bg-white rounded-2xl p-5 border border-slate-150 shadow-xs">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="h-9 w-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 uppercase font-semibold text-xs border">
                        {r.userId?.name ? r.userId.name.charAt(0) : '?'}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900">{r.userId?.name || 'Anonymous'}</h4>
                        <span className="text-[10px] text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center text-brand-500 text-xs font-bold bg-brand-50 px-2 py-0.5 rounded-md">
                      <Star className="h-3.5 w-3.5 fill-current mr-1" />
                      <span>{r.rating}</span>
                    </div>
                  </div>
                  <p className="text-slate-655 text-sm leading-relaxed">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Review Column */}
        <div>
          {isAuthenticated && user?.role === 'customer' ? (
            eligibleOrders.length > 0 ? (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-150 space-y-4">
                <h3 className="text-lg font-bold text-slate-900">Submit a Review</h3>
                <p className="text-xs text-slate-500">You bought this item recently! Let us know how it tasted.</p>

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  {reviewError && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-md flex items-start space-x-2">
                      <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                      <span className="text-xs text-red-700">{reviewError}</span>
                    </div>
                  )}
                  {reviewSuccess && (
                    <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded-md flex items-start space-x-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                      <span className="text-xs text-green-700">{reviewSuccess}</span>
                    </div>
                  )}

                  {/* Order Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Verify Order</label>
                    <select
                      value={selectedOrderId}
                      onChange={(e) => setSelectedOrderId(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-brand-500"
                    >
                      {eligibleOrders.map((o) => (
                        <option key={o._id} value={o._id}>
                          Order #{o._id.substring(18).toUpperCase()} (₹{o.totalAmount})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Rating Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Rating</label>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="focus:outline-none"
                        >
                          <Star className={`h-6 w-6 ${star <= rating ? 'text-brand-500 fill-current' : 'text-slate-250'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Comments</label>
                    <textarea
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Write your detailed review here..."
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={reviewSubmitLoading}
                    className="w-full flex justify-center items-center space-x-2 bg-brand-500 hover:bg-brand-450 text-slate-900 py-2.5 rounded-xl font-bold transition-colors text-xs"
                  >
                    <Send className="h-4 w-4" />
                    <span>{reviewSubmitLoading ? 'Submitting...' : 'Post Review'}</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-slate-100 rounded-2xl p-6 text-center border border-slate-150">
                <AlertCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <h4 className="text-sm font-semibold text-slate-700">Review Restrained</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  You can only review this dish once you have ordered and received it. Look at the menu to place an order!
                </p>
              </div>
            )
          ) : (
            <div className="bg-slate-100 rounded-2xl p-6 text-center border border-slate-150">
              <Link to="/login" className="text-xs font-bold text-brand-700 hover:text-brand-500">Sign in</Link>
              <p className="text-xs text-slate-500 mt-1">to submit reviews for this food item.</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating added-to-cart Toast */}
      {addedItemName && (
        <div className="fixed bottom-5 right-5 bg-slate-900 border border-brand-500 text-white py-3 px-5 rounded-xl shadow-2xl z-55 flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="h-5 w-5 text-brand-500" />
          <span className="text-xs font-semibold">{addedItemName} added to cart!</span>
        </div>
      )}
    </div>
  );
}
