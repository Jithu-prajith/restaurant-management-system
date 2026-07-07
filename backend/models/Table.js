import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: Number,
      required: [true, 'Please provide a table number'],
      unique: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Please provide the capacity of the table'],
      min: [1, 'Capacity must be at least 1'],
    },
    location: {
      type: String,
      enum: ['Indoor', 'Outdoor', 'Balcony', 'VIP'],
      default: 'Indoor',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Table = mongoose.model('Table', tableSchema);
export default Table;
