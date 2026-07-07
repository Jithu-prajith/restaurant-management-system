import Reservation from '../models/Reservation.js';
import Table from '../models/Table.js';

// @desc    Check reservation availability
// @route   GET /api/reservations/availability
// @access  Private
export const checkAvailability = async (req, res) => {
  try {
    const { date, time, guests } = req.query;

    if (!date || !time || !guests) {
      return res.status(400).json({
        success: false,
        message: 'Please specify date, time slot, and number of guests',
      });
    }

    const reservationDate = new Date(date);
    const guestCount = Number(guests);

    // 1. Get all active tables that can accommodate this guest count
    const possibleTables = await Table.find({
      active: true,
      capacity: { $gte: guestCount },
    });

    if (possibleTables.length === 0) {
      return res.json({
        success: true,
        available: false,
        message: 'No table is available for this party size.',
        tables: [],
      });
    }

    // 2. Get reservations on that date and time slot which are active (not cancelled)
    const activeReservations = await Reservation.find({
      reservationDate: {
        $gte: new Date(reservationDate.setHours(0, 0, 0, 0)),
        $lte: new Date(reservationDate.setHours(23, 59, 59, 999)),
      },
      reservationTime: time,
      status: { $ne: 'cancelled' },
    });

    // 3. Find tables that are already booked
    const bookedTableNumbers = activeReservations.map((r) => r.tableNumber);

    // 4. Filter out booked tables
    const availableTables = possibleTables.filter(
      (t) => !bookedTableNumbers.includes(t.tableNumber)
    );

    if (availableTables.length === 0) {
      return res.json({
        success: true,
        available: false,
        message: 'All suitable tables are fully booked for this time slot.',
        tables: [],
      });
    }

    res.json({
      success: true,
      available: true,
      message: 'Tables are available!',
      tables: availableTables,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create a table reservation
// @route   POST /api/reservations
// @access  Private
export const createReservation = async (req, res) => {
  try {
    const { customerName, phone, date, time, guests, specialRequests } = req.body;

    if (!customerName || !phone || !date || !time || !guests) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required reservation fields',
      });
    }

    const reservationDate = new Date(date);
    const guestCount = Number(guests);

    // Find and allocate an available table
    const possibleTables = await Table.find({
      active: true,
      capacity: { $gte: guestCount },
    }).sort('capacity'); // Match smallest fit first

    if (possibleTables.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'We do not have any table accommodating this party size.',
      });
    }

    const activeReservations = await Reservation.find({
      reservationDate: {
        $gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
        $lte: new Date(new Date(date).setHours(23, 59, 59, 999)),
      },
      reservationTime: time,
      status: { $ne: 'cancelled' },
    });

    const bookedTableNumbers = activeReservations.map((r) => r.tableNumber);
    const availableTable = possibleTables.find(
      (t) => !bookedTableNumbers.includes(t.tableNumber)
    );

    if (!availableTable) {
      return res.status(400).json({
        success: false,
        message: 'All matching tables are already reserved for this slot.',
      });
    }

    const reservation = await Reservation.create({
      userId: req.user._id,
      customerName,
      phone,
      reservationDate,
      reservationTime: time,
      guests: guestCount,
      tableNumber: availableTable.tableNumber,
      specialRequests: specialRequests || '',
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: `Table reservation created successfully! Allocated Table #${availableTable.tableNumber}.`,
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get current user's reservations
// @route   GET /api/reservations/my
// @access  Private
export const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ userId: req.user._id }).sort('-reservationDate');
    res.json({
      success: true,
      data: reservations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Cancel a reservation
// @route   PATCH /api/reservations/:id/cancel
// @access  Private
export const cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    // Ownership check (unless admin)
    if (reservation.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this reservation',
      });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.json({
      success: true,
      message: 'Reservation cancelled successfully',
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all reservations (Admin)
// @route   GET /api/reservations
// @access  Private/Admin
export const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find().sort('-createdAt');
    res.json({
      success: true,
      data: reservations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update reservation status (Admin)
// @route   PATCH /api/reservations/:id/status
// @access  Private/Admin
export const updateReservationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    reservation.status = status;
    await reservation.save();

    res.json({
      success: true,
      message: `Reservation status updated to ${status}`,
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
