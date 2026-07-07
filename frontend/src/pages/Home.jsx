import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFoods, setFilters } from '../features/foodSlice';
import { addToCart } from '../features/cartSlice';
import { 
  Search, 
  ArrowRight, 
  Star, 
  Calendar, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Plus, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';

const CATEGORIES = [
  { name: 'Starters', icon: '🍲', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=300' },
  { name: 'Main Course', icon: '🍛', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300' },
  { name: 'Desserts', icon: '🍰', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=300' },
  { name: 'Beverages', icon: '🥤', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=300' },
];

export default function Home() {
  const [searchVal, setSearchVal] = useState('');
  const [addedItemName, setAddedItemName] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleAddToCart = (food) => {
    dispatch(addToCart({
      foodId: food._id,
      name: food.name,
      price: food.price,
      image: food.image
    }));
    setAddedItemName(food.name);
    setTimeout(() => setAddedItemName(''), 2000);
  };
  
  const { items: foods, loading } = useSelector((state) => state.foods);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchFoods({}));
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setFilters({ search: searchVal }));
    navigate('/menu');
  };

  const selectCategory = (categoryName) => {
    dispatch(setFilters({ category: categoryName }));
    navigate('/menu');
  };

  // Get top 3 rated foods as featured
  const featuredDishes = [...foods]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* 1. Hero Section */}
      <div className="relative bg-slate-900 text-white overflow-hidden py-24 px-6 sm:px-12 lg:px-24">
        {/* Background Overlay Pattern */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-2 bg-slate-800 text-brand-400 px-3 py-1 rounded-full text-xs font-semibold">
              <Sparkles className="h-3 w-3" />
              <span>Savor the Finest Flavors</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
              Where Culinary Art Meets <span className="text-brand-500">Exquisite Dining</span>
            </h1>
            <p className="text-lg text-slate-350 max-w-xl">
              Order gourmet delicacies for instant hot delivery or secure the perfect table in advance for an unforgettable dining experience.
            </p>

            {/* Hero Search Bar */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 max-w-md">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search for Butter Chicken, Tikka..."
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-800 text-white placeholder-slate-400 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-brand-500 hover:bg-brand-450 text-slate-900 px-6 py-3 rounded-xl font-bold transition-colors flex items-center justify-center space-x-2 text-sm"
              >
                <span>Find Food</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="flex flex-wrap gap-6 pt-4 text-sm text-slate-400">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="h-5 w-5 text-brand-500" />
                <span>100% Hygienic</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-brand-500" />
                <span>Express Delivery</span>
              </div>
            </div>
          </div>

          {/* Hero Banner Image */}
          <div className="hidden lg:block relative">
            <div className="absolute -inset-1 bg-gradient-to-tr from-brand-500 to-amber-600 rounded-3xl blur opacity-30 animate-pulse-subtle"></div>
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
              alt="Culinary Spread"
              className="rounded-2xl shadow-2xl relative z-10 w-full h-[400px] object-cover"
            />
          </div>
        </div>
      </div>

      {/* 2. Category Shortcuts */}
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight text-center mb-10">
          Browse by Category
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => selectCategory(cat.name)}
              className="group relative h-40 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 text-left"
            >
              <div className="absolute inset-0 bg-slate-950/45 group-hover:bg-slate-950/35 transition-colors z-10"></div>
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-4 left-4 z-20 text-white">
                <span className="text-2xl mr-1">{cat.icon}</span>
                <h3 className="text-lg font-bold tracking-tight inline-block">{cat.name}</h3>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Featured Dishes */}
      <div className="bg-slate-100 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Our Signature Dishes</h2>
              <p className="text-slate-500 mt-2">Chef recommendations and guest favorites</p>
            </div>
            <Link
              to="/menu"
              className="text-brand-650 hover:text-brand-500 font-semibold flex items-center space-x-1"
            >
              <span>View Full Menu</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredDishes.map((food) => (
              <div key={food._id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-slate-150 transition-all flex flex-col">
                <div className="relative h-48 w-full">
                  <img src={food.image} alt={food.name} className="h-full w-full object-cover" />
                  <span className={`absolute top-4 left-4 px-2 py-1 text-xs font-semibold rounded-md text-white ${food.foodType === 'Veg' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                    {food.foodType}
                  </span>
                  <span className="absolute top-4 right-4 bg-slate-900/80 text-brand-400 px-2 py-1 rounded-md text-xs font-bold flex items-center space-x-1">
                    <Star className="h-3 w-3 fill-current" />
                    <span>{food.rating}</span>
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-slate-900">{food.name}</h3>
                    <span className="text-brand-700 font-extrabold text-lg">₹{food.price}</span>
                  </div>
                  <p className="text-slate-500 text-sm mb-6 flex-1">{food.description}</p>
                  
                  <div className="flex gap-2">
                    <Link
                      to={`/foods/${food._id}`}
                      className="flex-1 text-center py-2.5 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-colors"
                    >
                      View Details
                    </Link>
                    <button
                      onClick={() => handleAddToCart(food)}
                      className="bg-brand-500 hover:bg-brand-450 p-2.5 rounded-xl text-slate-900 font-bold transition-colors flex items-center justify-center"
                      title="Quick Add to Cart"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Table Reservation Call-To-Action */}
      <div className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <div className="p-10 sm:p-16 flex flex-col justify-center space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Enjoy a Premium Dining Experience
            </h2>
            <p className="text-slate-400">
              Skip the queue! Reserve your favorite spot in our restaurant. Whether it is an intimate candle-lit dinner, a family gathering, or a business lunch, we have got you covered.
            </p>
            <div className="flex flex-wrap gap-4 text-sm text-slate-350">
              <span className="flex items-center"><MapPin className="h-4 w-4 mr-1 text-brand-500" /> Balcony, Outdoor, VIP Cabin</span>
              <span className="flex items-center"><Calendar className="h-4 w-4 mr-1 text-brand-500" /> Pre-schedule Seating</span>
            </div>
            <div>
              <Link
                to={isAuthenticated && user?.role === 'customer' ? '/reservations' : '/login'}
                className="inline-flex items-center space-x-2 bg-brand-500 hover:bg-brand-450 text-slate-900 px-6 py-3.5 rounded-xl font-bold transition-colors text-sm shadow-lg"
              >
                <Calendar className="h-4 w-4" />
                <span>Book a Table Now</span>
              </Link>
            </div>
          </div>
          <div className="hidden lg:block relative h-full min-h-[400px]">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800"
              alt="Restaurant Dining Area"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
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
