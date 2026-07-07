import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Food from '../models/Food.js';
import Table from '../models/Table.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Reservation from '../models/Reservation.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding...');
  } catch (error) {
    console.error('Seeding Connection Error:', error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    // 1. Clear database
    await User.deleteMany();
    await Food.deleteMany();
    await Table.deleteMany();
    await Coupon.deleteMany();
    await Order.deleteMany();
    await Review.deleteMany();
    await Reservation.deleteMany();
    console.log('Cleared existing collections.');

    // 2. Create Users
    const users = [
      {
        name: 'System Admin',
        email: 'admin@restaurant.com',
        phone: '9999999901',
        password: 'password123',
        role: 'admin',
        address: 'Admin Cabin, Grand Restaurant, New Delhi',
        isVerified: true,
      },
      {
        name: 'Head Chef Mario',
        email: 'chef@restaurant.com',
        phone: '9999999902',
        password: 'password123',
        role: 'chef',
        address: 'Kitchen Station A, Grand Restaurant',
        isVerified: true,
      },
      {
        name: 'Delivery Agent John',
        email: 'delivery@restaurant.com',
        phone: '9999999903',
        password: 'password123',
        role: 'delivery',
        address: 'Valet Lounge, Grand Restaurant',
        isVerified: true,
      },
      {
        name: 'Cashier Clerk Sita',
        email: 'cashier@restaurant.com',
        phone: '9999999904',
        password: 'password123',
        role: 'cashier',
        address: 'Billing Counter, Grand Restaurant',
        isVerified: true,
      },
      {
        name: 'Valued Customer',
        email: 'customer@restaurant.com',
        phone: '9999999905',
        password: 'password123',
        role: 'customer',
        address: '123 Luxury Apartments, Connaught Place, New Delhi',
        isVerified: true,
      },
    ];

    const createdUsers = [];
    for (const u of users) {
      const user = await User.create(u);
      createdUsers.push(user);
    }
    console.log('Users seeded.');

    // 3. Create Foods
    const foods = [
      // Starters
      {
        name: 'Paneer Tikka',
        description: 'Tandoor-grilled cottage cheese cubes marinated in spiced yogurt and Indian herbs.',
        category: 'Starters',
        price: 249,
        image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600',
        foodType: 'Veg',
        preparationTime: 15,
        rating: 4.5,
        reviewCount: 1,
      },
      {
        name: 'Crispy Corn',
        description: 'Deep-fried sweet corn kernels tossed with spices, onion, and bell peppers.',
        category: 'Starters',
        price: 199,
        image: 'https://images.unsplash.com/photo-1615557960901-d41946417ca1?w=600',
        foodType: 'Veg',
        preparationTime: 12,
        rating: 4.2,
        reviewCount: 0,
      },
      {
        name: 'Chicken Tikka',
        description: 'Boneless chicken chunks marinated in yogurt, spices, and charcoal-grilled.',
        category: 'Starters',
        price: 299,
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600',
        foodType: 'Non-Veg',
        preparationTime: 20,
        rating: 4.7,
        reviewCount: 0,
      },
      {
        name: 'Garlic Bread with Cheese',
        description: 'Freshly baked sliced baguettes topped with garlic butter and melted mozzarella.',
        category: 'Starters',
        price: 159,
        image: 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=600',
        foodType: 'Veg',
        preparationTime: 10,
        rating: 4.3,
        reviewCount: 0,
      },

      // Main Course
      {
        name: 'Butter Chicken',
        description: 'Tender chicken simmered in a rich, creamy, tomato-butter gravy.',
        category: 'Main Course',
        price: 389,
        image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600',
        foodType: 'Non-Veg',
        preparationTime: 25,
        rating: 4.8,
        reviewCount: 1,
      },
      {
        name: 'Dal Makhani',
        description: 'Slow-cooked black lentils and red kidney beans enriched with butter and fresh cream.',
        category: 'Main Course',
        price: 279,
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600',
        foodType: 'Veg',
        preparationTime: 22,
        rating: 4.6,
        reviewCount: 0,
      },
      {
        name: 'Paneer Butter Masala',
        description: 'Cottage cheese pieces cooked in a luscious spicy-sweet gravy of tomatoes, cashews, and butter.',
        category: 'Main Course',
        price: 319,
        image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600',
        foodType: 'Veg',
        preparationTime: 18,
        rating: 4.5,
        reviewCount: 0,
      },
      {
        name: 'Awadhi Biryani (Chicken)',
        description: 'Fragrant basmati rice layered with juicy chicken, caramelized onions, and slow-cooked (dum).',
        category: 'Main Course',
        price: 369,
        image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600',
        foodType: 'Non-Veg',
        preparationTime: 25,
        rating: 4.9,
        reviewCount: 0,
      },

      // Desserts
      {
        name: 'Chocolate Lava Cake',
        description: 'Decadent cake with a rich liquid chocolate center served with vanilla ice cream.',
        category: 'Desserts',
        price: 189,
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600',
        foodType: 'Veg',
        preparationTime: 12,
        rating: 4.7,
        reviewCount: 0,
      },
      {
        name: 'Gulab Jamun (2 Pcs)',
        description: 'Soft milk-solid dumplings soaked in a warm, fragrant saffron-cardamom sugar syrup.',
        category: 'Desserts',
        price: 99,
        image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600',
        foodType: 'Veg',
        preparationTime: 5,
        rating: 4.6,
        reviewCount: 0,
      },
      {
        name: 'Sizzling Brownie',
        description: 'Warm fudge brownie served on a hot sizzler plate with cold vanilla ice cream and hot chocolate sauce.',
        category: 'Desserts',
        price: 229,
        image: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=600',
        foodType: 'Veg',
        preparationTime: 15,
        rating: 4.8,
        reviewCount: 0,
      },

      // Beverages
      {
        name: 'Virgin Mojito',
        description: 'Refreshing carbonated mocktail made with fresh lime juice, crushed mint leaves, and sugar syrup.',
        category: 'Beverages',
        price: 129,
        image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600',
        foodType: 'Veg',
        preparationTime: 5,
        rating: 4.1,
        reviewCount: 0,
      },
      {
        name: 'Mango Lassi',
        description: 'Traditional thick yogurt-based drink flavored with sweet ripe mangoes and cardamom.',
        category: 'Beverages',
        price: 119,
        image: 'https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?w=600',
        foodType: 'Veg',
        preparationTime: 5,
        rating: 4.6,
        reviewCount: 0,
      },
      {
        name: 'Cold Coffee with Ice Cream',
        description: 'Creamy blended milk, coffee powder, sugar, topped with a scoop of chocolate ice cream.',
        category: 'Beverages',
        price: 149,
        image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=600',
        foodType: 'Veg',
        preparationTime: 8,
        rating: 4.4,
        reviewCount: 0,
      },
    ];

    const seededFoods = await Food.insertMany(foods);
    console.log('Food menu seeded.');

    // 4. Create Tables
    const tables = [
      { tableNumber: 1, capacity: 2, location: 'Indoor' },
      { tableNumber: 2, capacity: 4, location: 'Indoor' },
      { tableNumber: 3, capacity: 4, location: 'Outdoor' },
      { tableNumber: 4, capacity: 6, location: 'Balcony' },
      { tableNumber: 5, capacity: 8, location: 'VIP' },
      { tableNumber: 6, capacity: 2, location: 'Outdoor' },
    ];
    await Table.insertMany(tables);
    console.log('Tables seeded.');

    // 5. Create Coupons
    const coupons = [
      {
        code: 'WELCOME100',
        discountType: 'fixed',
        discountValue: 100,
        minimumOrder: 499,
        maximumDiscount: 100,
        expiryDate: new Date('2030-12-31'),
        usageLimit: 500,
        active: true,
      },
      {
        code: 'TASTE50',
        discountType: 'percentage',
        discountValue: 15,
        minimumOrder: 299,
        maximumDiscount: 150,
        expiryDate: new Date('2030-12-31'),
        usageLimit: 1000,
        active: true,
      },
    ];
    await Coupon.insertMany(coupons);
    console.log('Coupons seeded.');

    // 6. Create a Sample Delivered Order and Review
    const customer = createdUsers.find((u) => u.role === 'customer');
    const paneerTikka = seededFoods.find((f) => f.name === 'Paneer Tikka');
    const butterChicken = seededFoods.find((f) => f.name === 'Butter Chicken');

    const sampleOrder = await Order.create({
      userId: customer._id,
      items: [
        {
          foodId: paneerTikka._id,
          name: paneerTikka.name,
          price: paneerTikka.price,
          quantity: 1,
          image: paneerTikka.image,
        },
        {
          foodId: butterChicken._id,
          name: butterChicken.name,
          price: butterChicken.price,
          quantity: 1,
          image: butterChicken.image,
        },
      ],
      deliveryAddress: customer.address,
      subtotal: paneerTikka.price + butterChicken.price,
      gst: parseFloat(((paneerTikka.price + butterChicken.price) * 0.05).toFixed(2)),
      deliveryCharge: 0,
      discount: 0,
      totalAmount: parseFloat(((paneerTikka.price + butterChicken.price) * 1.05).toFixed(2)),
      paymentMethod: 'Credit Card',
      paymentStatus: 'paid',
      paymentReference: 'SIM_TXN_SEED_9999',
      orderStatus: 'delivered',
      statusHistory: [
        { status: 'pending', note: 'Order placed.' },
        { status: 'accepted', note: 'Kitchen accepted.' },
        { status: 'preparing', note: 'Chef Mario is preparing.' },
        { status: 'ready', note: 'Ready for pickup.' },
        { status: 'out_for_delivery', note: 'John is heading to your location.' },
        { status: 'delivered', note: 'Delivered.' },
      ],
    });

    // Seed Sample Reviews
    await Review.create({
      userId: customer._id,
      foodId: paneerTikka._id,
      orderId: sampleOrder._id,
      rating: 5,
      comment: 'Absolutely amazing Paneer Tikka! Juicy and properly grilled.',
    });

    await Review.create({
      userId: customer._id,
      foodId: butterChicken._id,
      orderId: sampleOrder._id,
      rating: 4,
      comment: 'Delicious butter chicken, loved the gravy creaminess.',
    });

    console.log('Sample order & reviews seeded.');

    console.log('----------------------------------------------------');
    console.log('DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('Development logins:');
    users.forEach((u) => {
      console.log(`- Role: ${u.role.toUpperCase()} | Email: ${u.email} | Password: ${u.password}`);
    });
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('Seeding Failed:', error);
    process.exit(1);
  }
};

seedData();
