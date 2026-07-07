import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Food from '../models/Food.js';

dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB.');
    const count = await Food.countDocuments({});
    console.log(`Found ${count} food items in Food collection.`);
    const items = await Food.find({});
    console.log('Sample item:', items[0]);
    process.exit(0);
  } catch (error) {
    console.error('Error querying DB:', error);
    process.exit(1);
  }
};

run();
