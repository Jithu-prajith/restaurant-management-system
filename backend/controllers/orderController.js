import Order from '../models/Order.js';
import Food from '../models/Food.js';
import Coupon from '../models/Coupon.js';

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res) => {
  try {
    const { items, deliveryAddress, couponCode, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No items in the order',
      });
    }

    if (!deliveryAddress) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required',
      });
    }

    // 1. Recalculate totals using database prices (Never trust frontend totals)
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const food = await Food.findById(item.foodId);
      if (!food) {
        return res.status(404).json({
          success: false,
          message: `Food item '${item.name}' not found`,
        });
      }
      if (!food.availability) {
        return res.status(400).json({
          success: false,
          message: `Food item '${item.name}' is currently unavailable`,
        });
      }

      const itemCost = food.price * item.quantity;
      subtotal += itemCost;

      validatedItems.push({
        foodId: food._id,
        name: food.name,
        price: food.price,
        quantity: item.quantity,
        image: food.image,
      });
    }

    // 2. Validate Coupon if exists
    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true });
      if (coupon && new Date(coupon.expiryDate) >= new Date() && subtotal >= coupon.minimumOrder) {
        if (coupon.discountType === 'percentage') {
          discount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maximumDiscount > 0 && discount > coupon.maximumDiscount) {
            discount = coupon.maximumDiscount;
          }
        } else {
          discount = coupon.discountValue;
        }
        if (discount > subtotal) discount = subtotal;
      }
    }

    // Calculations
    const gst = parseFloat((subtotal * 0.05).toFixed(2)); // 5% GST
    const deliveryCharge = subtotal > 500 ? 0 : 40; // Free delivery above 500
    const totalAmount = parseFloat((subtotal + gst + deliveryCharge - discount).toFixed(2));

    // Simulated payment status
    let paymentStatus = 'pending';
    let paymentReference = '';
    if (paymentMethod !== 'Cash on Delivery') {
      paymentStatus = 'paid'; // Simulation of immediate success
      paymentReference = 'SIM_TXN_' + Math.random().toString(36).substring(2, 9).toUpperCase();
    }

    // Create Order
    const order = await Order.create({
      userId: req.user._id,
      items: validatedItems,
      deliveryAddress,
      subtotal,
      gst,
      deliveryCharge,
      discount,
      totalAmount,
      couponCode: couponCode || '',
      paymentMethod,
      paymentStatus,
      paymentReference,
      orderStatus: 'pending',
    });

    // Broadcast new order to Admin and Kitchen rooms
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('newOrder', order);
      io.to('kitchen').emit('newOrder', order);
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get user's own orders
// @route   GET /api/orders/my
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort('-createdAt');
    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single order details
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('assignedChef', 'name phone')
      .populate('assignedDeliveryPartner', 'name phone');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Access authorization check (owner or staff)
    const isStaff = ['admin', 'chef', 'delivery', 'cashier'].includes(req.user.role);
    const isOwner = order.userId._id.toString() === req.user._id.toString();

    if (!isOwner && !isStaff) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Cancel an order
// @route   PATCH /api/orders/:id/cancel
// @access  Private
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Check ownership
    if (order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order',
      });
    }

    // Cancellation limit: only pending orders can be cancelled
    if (order.orderStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending orders can be cancelled',
      });
    }

    order.orderStatus = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      note: 'Order cancelled by customer.',
    });
    await order.save();

    // Broadcast update
    const io = req.app.get('io');
    if (io) {
      io.to(`order_${order._id}`).emit('orderUpdate', order);
      io.to('admin').emit('orderUpdate', order);
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update order status (Staff & Admin)
// @route   PATCH /api/orders/:id/status
// @access  Private
export const updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Role eligibility check
    const allowedRoles = ['admin', 'chef', 'delivery', 'cashier'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Unauthorized staff role',
      });
    }

    // Check specific workflow state constraints (e.g. chef cannot set out_for_delivery)
    if (req.user.role === 'chef' && !['preparing', 'ready'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Chef can only set status to preparing or ready',
      });
    }
    if (req.user.role === 'delivery' && !['out_for_delivery', 'delivered'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Delivery partner can only set status to out_for_delivery or delivered',
      });
    }

    order.orderStatus = status;
    order.statusHistory.push({
      status,
      note: note || `Order status updated to ${status} by ${req.user.name}`,
    });

    // If marked delivered, update payment status for COD orders
    if (status === 'delivered' && order.paymentMethod === 'Cash on Delivery') {
      order.paymentStatus = 'paid';
    }

    await order.save();

    // Socket IO broadcast to specific order room and dashboard rooms
    const io = req.app.get('io');
    if (io) {
      io.to(`order_${order._id}`).emit('orderUpdate', order);
      io.to('admin').emit('orderUpdate', order);
      io.to('kitchen').emit('orderUpdate', order);
      io.to('delivery').emit('orderUpdate', order);
    }

    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all orders (Admin / Cashier / Chef)
// @route   GET /api/orders
// @access  Private
export const getAllOrders = async (req, res) => {
  try {
    const isStaff = ['admin', 'cashier', 'chef', 'delivery'].includes(req.user.role);
    if (!isStaff) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access all orders',
      });
    }

    const orders = await Order.find()
      .populate('userId', 'name phone')
      .populate('assignedChef', 'name')
      .populate('assignedDeliveryPartner', 'name')
      .sort('-createdAt');

    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Assign Staff to Order (Admin)
// @route   PATCH /api/orders/:id/assign
// @access  Private/Admin
export const assignStaff = async (req, res) => {
  try {
    const { chefId, deliveryId } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (chefId !== undefined) {
      order.assignedChef = chefId || null;
    }
    if (deliveryId !== undefined) {
      order.assignedDeliveryPartner = deliveryId || null;
    }

    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate('assignedChef', 'name phone')
      .populate('assignedDeliveryPartner', 'name phone');

    // Broadcast assignment update
    const io = req.app.get('io');
    if (io) {
      io.to(`order_${order._id}`).emit('orderUpdate', updatedOrder);
      io.to('admin').emit('orderUpdate', updatedOrder);
      io.to('kitchen').emit('orderUpdate', updatedOrder);
      io.to('delivery').emit('orderUpdate', updatedOrder);
    }

    res.json({
      success: true,
      message: 'Staff assignment updated successfully',
      data: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update order payment status (Admin / Cashier)
// @route   PATCH /api/orders/:id/payment
// @access  Private
export const updateOrderPaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const allowedRoles = ['admin', 'cashier'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Unauthorized staff role',
      });
    }

    order.paymentStatus = paymentStatus;
    if (paymentStatus === 'paid') {
      order.paymentReference = order.paymentReference || 'CASH_SETTLED_' + Math.random().toString(36).substring(2, 9).toUpperCase();
    }

    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate('userId', 'name phone')
      .populate('assignedChef', 'name')
      .populate('assignedDeliveryPartner', 'name');

    // Broadcast update
    const io = req.app.get('io');
    if (io) {
      io.to(`order_${order._id}`).emit('orderUpdate', updatedOrder);
      io.to('admin').emit('orderUpdate', updatedOrder);
    }

    res.json({
      success: true,
      message: `Payment status updated to ${paymentStatus}`,
      data: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

