import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFoods, setFilters, resetFilters } from '../features/foodSlice';
import { addToCart } from '../features/cartSlice';
import { Link } from 'react-router-dom';
import { 
  Search, 
  SlidersHorizontal, 
  Star, 
  Plus, 
  FilterX, 
  RotateCcw,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = ['Starters', 'Main Course', 'Desserts', 'Beverages'];

export default function Menu() {
  const dispatch = useDispatch();
  const { items: foods, loading, filters } = useSelector((state) => state.foods);
  const [addedItemName, setAddedItemName] = useState('');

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

  useEffect(() => {
    // Fetch foods matching active Redux filters
    dispatch(fetchFoods(filters));
  }, [dispatch, filters]);

  const handleFilterChange = (newFilters) => {
    dispatch(setFilters(newFilters));
  };

  const handleReset = () => {
    dispatch(resetFilters());
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-brand-655 font-bold text-xs uppercase tracking-widest bg-brand-50 px-3 py-1 rounded-full">Menu Catalog</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
          Explore Our Delicious Offerings
        </h1>
        <p className="text-slate-500 mt-2 text-sm">
          Fresh, high-quality ingredients compiled into premium recipes by our culinary experts.
        </p>
      </div>

      {/* Filters & Search Control Bar */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-150 mb-8 grid grid-cols-1 lg:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="relative col-span-1 lg:col-span-2">
          <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by dish name..."
            value={filters.search}
            onChange={(e) => handleFilterChange({ search: e.target.value })}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
          />
        </div>

        {/* Sort Selection */}
        <div>
          <select
            value={filters.sort}
            onChange={(e) => handleFilterChange({ sort: e.target.value })}
            className="w-full py-2 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm bg-white text-slate-700"
          >
            <option value="-createdAt">Newest Additions</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="-rating">Rating: Highest First</option>
          </select>
        </div>

        {/* Reset Buttons */}
        <div className="flex justify-end">
          <button
            onClick={handleReset}
            className="flex items-center space-x-2 text-slate-500 hover:text-slate-900 text-sm font-semibold border border-slate-200 py-2 px-4 rounded-xl hover:bg-slate-50 transition-colors w-full lg:w-auto justify-center"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-150 self-start space-y-6">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <SlidersHorizontal className="h-5 w-5 text-slate-700" />
            <h2 className="text-md font-bold text-slate-900">Filters</h2>
          </div>

          {/* Categories Filter */}
          <div>
            <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-3">Category</h3>
            <div className="space-y-2">
              <button
                onClick={() => handleFilterChange({ category: '' })}
                className={`w-full text-left py-2 px-3.5 rounded-lg text-sm transition-colors ${
                  filters.category === ''
                    ? 'bg-brand-500 font-semibold text-slate-900'
                    : 'text-slate-655 hover:bg-slate-100'
                }`}
              >
                All Categories
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleFilterChange({ category: cat })}
                  className={`w-full text-left py-2 px-3.5 rounded-lg text-sm transition-colors ${
                    filters.category === cat
                      ? 'bg-brand-500 font-semibold text-slate-900'
                      : 'text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Food Type Filter */}
          <div>
            <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-3">Diet</h3>
            <div className="flex gap-2">
              {['', 'Veg', 'Non-Veg'].map((t) => (
                <button
                  key={t}
                  onClick={() => handleFilterChange({ foodType: t })}
                  className={`flex-1 text-center py-2 rounded-lg text-xs font-semibold border transition-all ${
                    filters.foodType === t
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'border-slate-205 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t === '' ? 'All' : t}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div>
            <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-3">Price Range (₹)</h3>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange({ minPrice: e.target.value })}
                className="w-1/2 p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              <span className="text-slate-400 text-xs">to</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange({ maxPrice: e.target.value })}
                className="w-1/2 p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>

        {/* Menu Items Grid */}
        <div className="col-span-1 lg:col-span-3">
          {loading ? (
            <LoadingSpinner />
          ) : foods.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-150 p-12 text-center shadow-sm">
              <FilterX className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900">No Food Items Found</h3>
              <p className="text-slate-500 text-sm mt-1">Try resetting filters or adjusting search queries.</p>
              <button
                onClick={handleReset}
                className="mt-6 inline-flex items-center space-x-2 bg-brand-500 hover:bg-brand-450 text-slate-900 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {foods.map((food) => (
                <div
                  key={food._id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-slate-150 transition-all flex flex-col group"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      src={food.image}
                      alt={food.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span
                      className={`absolute top-4 left-4 px-2 py-1 text-[10px] font-bold tracking-wide uppercase rounded-md text-white ${
                        food.foodType === 'Veg' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    >
                      {food.foodType}
                    </span>
                    <span className="absolute top-4 right-4 bg-slate-900/80 text-brand-400 px-2 py-1 rounded-md text-xs font-bold flex items-center space-x-1">
                      <Star className="h-3 w-3 fill-current" />
                      <span>{food.rating || 'New'}</span>
                    </span>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-1.5">
                      <h3 className="text-md font-bold text-slate-900 group-hover:text-brand-700 transition-colors">
                        {food.name}
                      </h3>
                      <span className="text-brand-700 font-extrabold text-md shrink-0 ml-2">
                        ₹{food.price}
                      </span>
                    </div>

                    <p className="text-slate-500 text-xs leading-relaxed mb-5 line-clamp-2">
                      {food.description}
                    </p>

                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                      <span className="text-xs text-slate-400 font-medium">
                        Prep: {food.preparationTime} mins
                      </span>
                      <div className="flex gap-1.5">
                        <Link
                          to={`/foods/${food._id}`}
                          className="py-1.5 px-3 border border-slate-205 rounded-lg text-xs font-semibold text-slate-655 hover:bg-slate-50"
                        >
                          Details
                        </Link>
                        {food.availability ? (
                          <button
                            onClick={() => handleAddToCart(food)}
                            className="bg-brand-500 hover:bg-brand-450 p-1.5 rounded-lg text-slate-900 font-bold transition-colors"
                          >
                            <Plus className="h-4.5 w-4.5" />
                          </button>
                        ) : (
                          <span className="text-[10px] text-red-500 font-bold uppercase py-1.5 px-2 bg-red-50 rounded-lg">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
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
