import Table from '../models/Table.js';

// @desc    Create a new table
// @route   POST /api/tables
// @access  Private/Admin
export const createTable = async (req, res) => {
  try {
    const { tableNumber, capacity, location } = req.body;

    const exists = await Table.findOne({ tableNumber });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: `Table number ${tableNumber} already exists`,
      });
    }

    const table = await Table.create({
      tableNumber,
      capacity,
      location,
    });

    res.status(201).json({
      success: true,
      message: 'Table created successfully',
      data: table,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all tables
// @route   GET /api/tables
// @access  Public
export const getAllTables = async (req, res) => {
  try {
    const tables = await Table.find().sort('tableNumber');
    res.json({
      success: true,
      data: tables,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update a table
// @route   PUT /api/tables/:id
// @access  Private/Admin
export const updateTable = async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found',
      });
    }

    res.json({
      success: true,
      message: 'Table updated successfully',
      data: table,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete a table
// @route   DELETE /api/tables/:id
// @access  Private/Admin
export const deleteTable = async (req, res) => {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found',
      });
    }

    res.json({
      success: true,
      message: 'Table deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
