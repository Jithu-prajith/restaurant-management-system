import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  LayoutDashboard, 
  ChefHat, 
  Utensils, 
  Calendar, 
  Tag, 
  Users, 
  Plus, 
  Trash2, 
  Edit, 
  DollarSign, 
  ShoppingBag,
  TrendingUp,
  Table as TableIcon
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const COLORS = ['#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Data States
  const [stats, setStats] = useState(null);
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [tables, setTables] = useState([]);

  // Forms / Editing states
  const [foodForm, setFoodForm] = useState({ name: '', description: '', category: 'Main Course', price: '', foodType: 'Veg', preparationTime: '' });
  const [editingFoodId, setEditingFoodId] = useState(null);
  const [couponForm, setCouponForm] = useState({ code: '', discountType: 'percentage', discountValue: '', minimumOrder: '', expiryDate: '' });
  const [tableForm, setTableForm] = useState({ tableNumber: '', capacity: '', location: 'Indoor' });

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [statsRes, foodsRes, ordersRes, usersRes, resRes, couponsRes, tablesRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/foods'),
        api.get('/orders'),
        api.get('/admin/users'),
        api.get('/reservations'),
        api.get('/coupons'),
        api.get('/tables')
      ]);

      setStats(statsRes.data.data);
      setFoods(foodsRes.data.data);
      setOrders(ordersRes.data.data);
      setUsers(usersRes.data.data);
      setReservations(resRes.data.data);
      setCoupons(couponsRes.data.data);
      setTables(tablesRes.data.data);
    } catch (err) {
      console.error('Error loading Admin Panel data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // FOOD CRUD
  const handleFoodSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingFoodId) {
        await api.put(`/foods/${editingFoodId}`, foodForm);
        alert('Food updated successfully!');
      } else {
        await api.post('/foods', foodForm);
        alert('Food added successfully!');
      }
      setFoodForm({ name: '', description: '', category: 'Main Course', price: '', foodType: 'Veg', preparationTime: '' });
      setEditingFoodId(null);
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing food operation');
    }
  };

  const handleEditFood = (food) => {
    setEditingFoodId(food._id);
    setFoodForm({
      name: food.name,
      description: food.description,
      category: food.category,
      price: food.price,
      foodType: food.foodType,
      preparationTime: food.preparationTime
    });
  };

  const handleDeleteFood = async (id) => {
    if (!window.confirm('Delete this food item?')) return;
    try {
      await api.delete(`/foods/${id}`);
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  // STAFF ROLES
  const handleUpdateRole = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      alert('User role updated!');
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role');
    }
  };

  // STAFF ASSIGNMENTS
  const handleAssignStaff = async (orderId, field, id) => {
    try {
      const body = {};
      body[field] = id;
      await api.patch(`/orders/${orderId}/assign`, body);
      loadAllData();
    } catch (err) {
      alert('Failed to assign staff member');
    }
  };

  // RESERVATIONS
  const handleUpdateResStatus = async (resId, newStatus) => {
    try {
      await api.patch(`/reservations/${resId}/status`, { status: newStatus });
      loadAllData();
    } catch (err) {
      alert('Failed to update reservation');
    }
  };

  // TABLES
  const handleTableSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tables', tableForm);
      setTableForm({ tableNumber: '', capacity: '', location: 'Indoor' });
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Table creation failed');
    }
  };

  const handleDeleteTable = async (id) => {
    if (!window.confirm('Remove this table?')) return;
    try {
      await api.delete(`/tables/${id}`);
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  // COUPONS
  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', couponForm);
      setCouponForm({ code: '', discountType: 'percentage', discountValue: '', minimumOrder: '', expiryDate: '' });
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Coupon creation failed');
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (!window.confirm('Delete coupon?')) return;
    try {
      await api.delete(`/coupons/${id}`);
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading) return <LoadingSpinner />;

  // Filter lists of chefs and delivery agents for orders assignment dropdowns
  const chefs = users.filter((u) => u.role === 'chef');
  const deliveryAgents = users.filter((u) => u.role === 'delivery');

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1 flex flex-col lg:flex-row gap-8">
      {/* Sidebar navigation */}
      <div className="lg:w-64 bg-white rounded-3xl p-5 border border-slate-150 shadow-sm space-y-2 self-start shrink-0 w-full">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-3 mb-4">Administration</h2>
        <button
          onClick={() => setActiveTab('overview')}
          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'overview' ? 'bg-brand-500 text-slate-900 shadow-sm' : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <LayoutDashboard className="h-4.5 w-4.5" />
          <span>Overview Insights</span>
        </button>
        <button
          onClick={() => setActiveTab('foods')}
          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'foods' ? 'bg-brand-500 text-slate-900 shadow-sm' : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <Utensils className="h-4.5 w-4.5" />
          <span>Food Catalog CRUD</span>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'orders' ? 'bg-brand-500 text-slate-900 shadow-sm' : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <ShoppingBag className="h-4.5 w-4.5" />
          <span>Order Dispatch & Staff</span>
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'users' ? 'bg-brand-500 text-slate-900 shadow-sm' : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <Users className="h-4.5 w-4.5" />
          <span>Role Management</span>
        </button>
        <button
          onClick={() => setActiveTab('reservations')}
          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'reservations' ? 'bg-brand-500 text-slate-900 shadow-sm' : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <Calendar className="h-4.5 w-4.5" />
          <span>Reservations Audit</span>
        </button>
        <button
          onClick={() => setActiveTab('coupons')}
          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'coupons' ? 'bg-brand-500 text-slate-900 shadow-sm' : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <Tag className="h-4.5 w-4.5" />
          <span>Promos & Coupons</span>
        </button>
        <button
          onClick={() => setActiveTab('tables')}
          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'tables' ? 'bg-brand-500 text-slate-900 shadow-sm' : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <TableIcon className="h-4.5 w-4.5" />
          <span>Tables config</span>
        </button>
      </div>

      {/* Main Panel Content */}
      <div className="flex-1 bg-white rounded-3xl p-6 border border-slate-150 shadow-sm min-w-0">
        
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-8 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900">Restaurant Analytics Overview</h2>
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 rounded-2xl p-4 border flex items-center space-x-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-500 rounded-lg"><DollarSign className="h-5 w-5" /></div>
                <div><span className="text-[10px] text-slate-400 block font-semibold uppercase">Revenue</span><span className="text-md font-bold text-slate-900">₹{stats.counts?.totalRevenue}</span></div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border flex items-center space-x-3">
                <div className="p-2.5 bg-amber-50 text-amber-500 rounded-lg"><ShoppingBag className="h-5 w-5" /></div>
                <div><span className="text-[10px] text-slate-400 block font-semibold uppercase">Total Orders</span><span className="text-md font-bold text-slate-900">{stats.counts?.totalOrders}</span></div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border flex items-center space-x-3">
                <div className="p-2.5 bg-blue-50 text-blue-500 rounded-lg"><Calendar className="h-5 w-5" /></div>
                <div><span className="text-[10px] text-slate-400 block font-semibold uppercase">Reservations</span><span className="text-md font-bold text-slate-900">{stats.counts?.totalReservations}</span></div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border flex items-center space-x-3">
                <div className="p-2.5 bg-purple-50 text-purple-500 rounded-lg"><Users className="h-5 w-5" /></div>
                <div><span className="text-[10px] text-slate-400 block font-semibold uppercase">Customers</span><span className="text-md font-bold text-slate-900">{stats.counts?.totalUsers}</span></div>
              </div>
            </div>

            {/* Graphs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
              {/* Sales trend */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-700 flex items-center"><TrendingUp className="h-4.5 w-4.5 mr-1.5" /> Sales Trend (Last 7 Days)</h3>
                <div className="h-64 border rounded-2xl p-3 bg-slate-50">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="revenue" stroke="#f59e0b" fill="#fef3c7" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top Dishes */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-700 flex items-center"><Utensils className="h-4.5 w-4.5 mr-1.5" /> Top 5 Selling Dishes</h3>
                <div className="h-64 border rounded-2xl p-3 bg-slate-50">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.topDishes}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="quantity" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FOOD CATALOG CRUD */}
        {activeTab === 'foods' && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center pb-3 border-b">
              <h2 className="text-xl font-extrabold text-slate-900">Food Menu Management</h2>
              {editingFoodId && (
                <button onClick={() => {
                  setEditingFoodId(null);
                  setFoodForm({ name: '', description: '', category: 'Main Course', price: '', foodType: 'Veg', preparationTime: '' });
                }} className="text-xs text-brand-600 font-semibold underline">Cancel Edit</button>
              )}
            </div>

            {/* Food Creation Form */}
            <form onSubmit={handleFoodSubmit} className="bg-slate-50 p-5 rounded-2xl border space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Dish Name</label>
                <input type="text" required value={foodForm.name} onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })} className="w-full p-2 border rounded-xl text-xs" placeholder="e.g. Garlic Naan" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Category</label>
                <select value={foodForm.category} onChange={(e) => setFoodForm({ ...foodForm, category: e.target.value })} className="w-full p-2 border rounded-xl text-xs bg-white">
                  <option value="Starters">Starters</option>
                  <option value="Main Course">Main Course</option>
                  <option value="Desserts">Desserts</option>
                  <option value="Beverages">Beverages</option>
                </select>
              </div>
              <div className="col-span-1 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-550 mb-1">Description</label>
                <textarea rows={2} required value={foodForm.description} onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })} className="w-full p-2 border rounded-xl text-xs" placeholder="Describe the dish ingredients..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Price (₹)</label>
                <input type="number" required value={foodForm.price} onChange={(e) => setFoodForm({ ...foodForm, price: Number(e.target.value) })} className="w-full p-2 border rounded-xl text-xs" placeholder="₹" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Diet Type</label>
                <select value={foodForm.foodType} onChange={(e) => setFoodForm({ ...foodForm, foodType: e.target.value })} className="w-full p-2 border rounded-xl text-xs bg-white">
                  <option value="Veg">Veg</option>
                  <option value="Non-Veg">Non-Veg</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Prep Time (Mins)</label>
                <input type="number" required value={foodForm.preparationTime} onChange={(e) => setFoodForm({ ...foodForm, preparationTime: Number(e.target.value) })} className="w-full p-2 border rounded-xl text-xs" placeholder="e.g. 15" />
              </div>
              <div>
                <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-sm">
                  <Plus className="h-4.5 w-4.5" />
                  <span>{editingFoodId ? 'Update Dish Details' : 'Add New Menu Item'}</span>
                </button>
              </div>
            </form>

            {/* Menu List Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs text-left text-slate-500">
                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-[10px] tracking-wider border-b">
                  <tr>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Diet</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {foods.map((food) => (
                    <tr key={food._id} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{food.name}</td>
                      <td className="py-3.5 px-4">{food.category}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">₹{food.price}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          food.foodType === 'Veg' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                        }`}>{food.foodType}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right flex justify-end space-x-2">
                        <button onClick={() => handleEditFood(food)} className="text-blue-500 hover:text-blue-700 p-1.5 bg-slate-100 rounded-lg"><Edit className="h-3.5 w-3.5" /></button>
                        <button onClick={() => handleDeleteFood(food._id)} className="text-red-500 hover:text-red-750 p-1.5 bg-slate-100 rounded-lg"><Trash2 className="h-3.5 w-3.5" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDER STAFF DISPATCH */}
        {activeTab === 'orders' && (
          <div className="space-y-8 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900">Order Dispatch & Staff Assignment</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-[10px] tracking-wider border-b">
                  <tr>
                    <th className="py-3 px-3">Ticket</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Assign Chef</th>
                    <th className="py-3 px-3">Assign Driver</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-650">
                  {orders.map((o) => (
                    <tr key={o._id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 block">#{o._id.substring(18).toUpperCase()}</span>
                        <span className="text-[10px] text-slate-400">Total: ₹{o.totalAmount}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-700">{o.orderStatus}</span>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={o.assignedChef?._id || ''}
                          onChange={(e) => handleAssignStaff(o._id, 'chefId', e.target.value)}
                          className="p-1.5 border rounded-lg text-xs bg-white text-slate-700"
                        >
                          <option value="">Unassigned</option>
                          {chefs.map((c) => (
                            <option key={c._id} value={c._id}>{c.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={o.assignedDeliveryPartner?._id || ''}
                          onChange={(e) => handleAssignStaff(o._id, 'deliveryId', e.target.value)}
                          className="p-1.5 border rounded-lg text-xs bg-white text-slate-700"
                        >
                          <option value="">Unassigned</option>
                          {deliveryAgents.map((d) => (
                            <option key={d._id} value={d._id}>{d.name}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: USER ROLE CONFIGURATION */}
        {activeTab === 'users' && (
          <div className="space-y-8 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900">Staff Roles Mapping</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-[10px] tracking-wider border-b">
                  <tr>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role Mapping</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-650">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-800">{u.name}</td>
                      <td className="py-3 px-4">{u.email}</td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateRole(u._id, e.target.value)}
                          className="p-1 border rounded bg-white text-slate-700 text-xs font-semibold"
                        >
                          <option value="customer">customer</option>
                          <option value="admin">admin</option>
                          <option value="chef">chef</option>
                          <option value="delivery">delivery</option>
                          <option value="cashier">cashier</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: RESERVATIONS */}
        {activeTab === 'reservations' && (
          <div className="space-y-8 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900">Reservations Audit</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-[10px] tracking-wider border-b">
                  <tr>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Details</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-650">
                  {reservations.map((res) => (
                    <tr key={res._id} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-800 block">{res.customerName}</span>
                        <span className="text-[10px] text-slate-400">{res.phone}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-700 block">Table #{res.tableNumber} | Guests: {res.guests}</span>
                        <span className="text-[10px] text-slate-500">{new Date(res.reservationDate).toLocaleDateString()} at {res.reservationTime}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                          res.status === 'confirmed' ? 'bg-green-50 text-green-600' : res.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-550'
                        }`}>{res.status}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1">
                        {res.status === 'pending' && (
                          <button onClick={() => handleUpdateResStatus(res._id, 'confirmed')} className="text-emerald-500 font-bold hover:underline">Confirm</button>
                        )}
                        {res.status !== 'cancelled' && res.status !== 'completed' && (
                          <button onClick={() => handleUpdateResStatus(res._id, 'cancelled')} className="text-red-550 font-semibold hover:underline ml-2">Cancel</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: PROMOS AND COUPONS */}
        {activeTab === 'coupons' && (
          <div className="space-y-8 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900">Promotional Coupon Management</h2>
            <form onSubmit={handleCouponSubmit} className="bg-slate-50 p-5 border rounded-2xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Coupon Code</label>
                <input type="text" required value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full p-2 border rounded-xl text-xs uppercase" placeholder="e.g. DIWALI50" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Discount Type</label>
                <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} className="w-full p-2 border rounded-xl text-xs bg-white">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Flat (₹)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Discount Value</label>
                <input type="number" required value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })} className="w-full p-2 border rounded-xl text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Min Order Requirement</label>
                <input type="number" required value={couponForm.minimumOrder} onChange={(e) => setCouponForm({ ...couponForm, minimumOrder: Number(e.target.value) })} className="w-full p-2 border rounded-xl text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Expiry Date</label>
                <input type="date" required value={couponForm.expiryDate} onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
              </div>
              <div>
                <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs shadow-xs">Add Coupon</button>
              </div>
            </form>

            {/* Coupons list */}
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-[10px] tracking-wider border-b">
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Discount</th>
                    <th className="py-3 px-4">Min Spend</th>
                    <th className="py-3 px-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-650">
                  {coupons.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-900">{c.code}</td>
                      <td className="py-3 px-4">{c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}</td>
                      <td className="py-3 px-4">₹{c.minimumOrder}</td>
                      <td className="py-3 px-4 text-right">
                        <button onClick={() => handleDeleteCoupon(c._id)} className="text-red-500 p-1 bg-slate-100 rounded-lg hover:text-red-750"><Trash2 className="h-3.5 w-3.5" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: TABLES */}
        {activeTab === 'tables' && (
          <div className="space-y-8 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900">Tables Seating Configurations</h2>
            <form onSubmit={handleTableSubmit} className="bg-slate-50 p-5 border rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Table Number</label>
                <input type="number" required value={tableForm.tableNumber} onChange={(e) => setTableForm({ ...tableForm, tableNumber: Number(e.target.value) })} className="w-full p-2 border rounded-xl text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Capacity</label>
                <input type="number" required value={tableForm.capacity} onChange={(e) => setTableForm({ ...tableForm, capacity: Number(e.target.value) })} className="w-full p-2 border rounded-xl text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-550 mb-1">Location</label>
                <select value={tableForm.location} onChange={(e) => setTableForm({ ...tableForm, location: e.target.value })} className="w-full p-2 border rounded-xl text-xs bg-white">
                  <option value="Indoor">Indoor</option>
                  <option value="Outdoor">Outdoor</option>
                  <option value="Balcony">Balcony</option>
                  <option value="VIP">VIP</option>
                </select>
              </div>
              <div>
                <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs shadow-xs">Add Table</button>
              </div>
            </form>

            <div className="overflow-x-auto">
              <table className="min-w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-[10px] tracking-wider border-b">
                  <tr>
                    <th className="py-3 px-4">Table #</th>
                    <th className="py-3 px-4">Capacity</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-650">
                  {tables.map((t) => (
                    <tr key={t._id} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4 font-bold text-slate-900">Table #{t.tableNumber}</td>
                      <td className="py-3.5 px-4">{t.capacity} Seats</td>
                      <td className="py-3.5 px-4">{t.location}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button onClick={() => handleDeleteTable(t._id)} className="text-red-500 p-1 bg-slate-100 rounded-lg hover:text-red-750"><Trash2 className="h-3.5 w-3.5" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
