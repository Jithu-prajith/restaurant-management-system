import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    customerName: {
      type: String,
      required: [true, 'Please provide customer name'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Please provide contact phone'],
    },
    reservationDate: {
      type: Date,
      required: [true, 'Please select reservation date'],
    },
    reservationTime: {
      type: String,
      required: [true, 'Please select reservation time (e.g. HH:MM)'],
    },
    guests: {
      type: Number,
      required: [true, 'Please specify the number of guests'],
      min: [1, 'Number of guests must be at least 1'],
    },
    tableNumber: {
      type: Number,
      required: [true, 'Please provide standard table number allocation'],
    },
    specialRequests: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

const Reservation = mongoose.model('Reservation', reservationSchema);
export default Reservation;
