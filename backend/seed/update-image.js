import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Food from '../models/Food.js';

dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB.');
    
    const result = await Food.updateOne(
      { name: 'Garlic Bread with Cheese' },
      { $set: { image: 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=600' } }
    );
    
    console.log('Database update completed:', result);
    process.exit(0);
  } catch (error) {
    console.error('Error updating database image:', error);
    process.exit(1);
  }
};

run();
