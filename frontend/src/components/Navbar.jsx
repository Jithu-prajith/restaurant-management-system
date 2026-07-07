import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../features/authSlice';
import { clearCart } from '../features/cartSlice';
import { 
  ShoppingBag, 
  User as UserIcon, 
  LogOut, 
  LayoutDashboard, 
  Calendar, 
  ClipboardList, 
  Menu as MenuIcon, 
  X, 
  UtensilsCrossed 
} from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCart());
    setProfileDropdownOpen(false);
    navigate('/login');
  };

  const cartCount = items.reduce((total, item) => total + item.quantity, 0);

  const staffDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'admin': return '/admin';
      case 'chef': return '/kitchen';
      case 'delivery': return '/delivery';
      case 'cashier': return '/cashier';
      default: return '/';
    }
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-brand-500 p-2 rounded-lg text-slate-900">
                <UtensilsCrossed className="h-6 w-6 font-bold" />
              </div>
              <span className="text-xl font-bold tracking-tight text-brand-400">Flavoria</span>
            </Link>
            {/* Desktop Navigation */}
            <div className="hidden md:flex ml-10 space-x-8">
              <NavLink 
                to="/" 
                className={({ isActive }) => 
                  `nav-glow inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors ${isActive ? 'text-brand-400 active' : 'text-slate-300 hover:text-white'}`
                }
              >
                Home
              </NavLink>
              <NavLink 
                to="/menu" 
                className={({ isActive }) => 
                  `nav-glow inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors ${isActive ? 'text-brand-400 active' : 'text-slate-300 hover:text-white'}`
                }
              >
                Menu
              </NavLink>
              {isAuthenticated && user?.role === 'customer' && (
                <>
                  <NavLink 
                    to="/reservations" 
                    className={({ isActive }) => 
                      `nav-glow inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors ${isActive ? 'text-brand-400 active' : 'text-slate-300 hover:text-white'}`
                    }
                  >
                    Book Table
                  </NavLink>
                  <NavLink 
                    to="/my-orders" 
                    className={({ isActive }) => 
                      `nav-glow inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors ${isActive ? 'text-brand-400 active' : 'text-slate-300 hover:text-white'}`
                    }
                  >
                    My Orders
                  </NavLink>
                </>
              )}
            </div>
          </div>

          {/* Icons & Account */}
          <div className="hidden md:flex items-center space-x-6">
            {/* Cart Icon */}
            {(!isAuthenticated || user?.role === 'customer') && (
              <Link to="/cart" className="relative p-2 text-slate-300 hover:text-white transition-colors">
                <ShoppingBag className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-brand-500 text-slate-900 font-bold text-xs h-5 w-5 rounded-full flex items-center justify-center animate-pulse-subtle">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* Profile Dropdown */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors focus:outline-none"
                >
                  <div className="h-8 w-8 bg-slate-800 rounded-full border border-slate-700 flex items-center justify-center font-semibold text-brand-400 uppercase">
                    {user?.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium">{user?.name}</span>
                </button>

                {profileDropdownOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-lg shadow-xl bg-slate-800 border border-slate-750 py-1 ring-1 ring-black ring-opacity-5 z-55">
                    {user?.role !== 'customer' && (
                      <Link
                        to={staffDashboardLink()}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white"
                      >
                        <LayoutDashboard className="h-4 w-4 mr-3 text-brand-400" />
                        Staff Dashboard
                      </Link>
                    )}
                    <Link
                      to="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white"
                    >
                      <UserIcon className="h-4 w-4 mr-3 text-brand-400" />
                      My Profile
                    </Link>
                    {user?.role === 'customer' && (
                      <Link
                        to="/reservations"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white"
                      >
                        <Calendar className="h-4 w-4 mr-3 text-brand-400" />
                        Reservations
                      </Link>
                    )}
                    <hr className="border-slate-700 my-1" />
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center px-4 py-2.5 text-sm text-red-400 hover:bg-red-950/30 hover:text-red-300"
                    >
                      <LogOut className="h-4 w-4 mr-3" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white px-3 py-2 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium bg-brand-500 hover:bg-brand-650 text-slate-900 px-4 py-2 rounded-lg transition-colors font-semibold"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
            {(!isAuthenticated || user?.role === 'customer') && (
              <Link to="/cart" className="relative p-2 text-slate-300 hover:text-white transition-colors">
                <ShoppingBag className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-brand-500 text-slate-900 font-bold text-xs h-5 w-5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-400 hover:text-white focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-t border-slate-800 py-3 px-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Home
          </Link>
          <Link
            to="/menu"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Menu
          </Link>
          {isAuthenticated && user?.role === 'customer' && (
            <>
              <Link
                to="/reservations"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Book Table
              </Link>
              <Link
                to="/my-orders"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                My Orders
              </Link>
            </>
          )}
          <hr className="border-slate-800 my-2" />
          {isAuthenticated ? (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Logged in as: {user?.name}
              </div>
              {user?.role !== 'customer' && (
                <Link
                  to={staffDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-2 rounded-md text-base font-medium text-brand-400 hover:bg-slate-800"
                >
                  <LayoutDashboard className="h-5 w-5 mr-3" />
                  Staff Dashboard
                </Link>
              )}
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <UserIcon className="h-5 w-5 mr-3" />
                My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="flex w-full items-center px-3 py-2 rounded-md text-base font-medium text-red-400 hover:bg-red-950/20"
              >
                <LogOut className="h-5 w-5 mr-3" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-2 rounded-md border border-slate-700 text-sm font-semibold text-slate-300 hover:text-white"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-2 rounded-md bg-brand-500 text-slate-900 text-sm font-semibold hover:bg-brand-450"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
