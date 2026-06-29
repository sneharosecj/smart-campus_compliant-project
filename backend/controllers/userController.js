const User = require('../models/User');
const Complaint = require('../models/Complaint');

// @route GET /api/users
// @desc  Get all users (superadmin only) - supports ?role=admin filter
const getUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;

    const users = await User.find(filter)
      .select('-password')
      .populate('category', 'name');

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route POST /api/users
// @desc  Superadmin creates an Admin (or another Superadmin) account
const createAdmin = async (req, res) => {
  try {
    const { name, email, password, role, category } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    if (role === 'admin' && !category) {
      return res.status(400).json({ message: 'Category is required for admin accounts' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      category: role === 'admin' ? category : null
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      category: user.category
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/users/:id
// @desc  Superadmin edits a user (role, category, name, etc.)
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    user.role = req.body.role || user.role;
    if (req.body.category !== undefined) user.category = req.body.category;
    if (req.body.password) user.password = req.body.password;

    const updated = await user.save();
    await updated.populate('category', 'name');

    res.status(200).json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      category: updated.category
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/users/:id
// @desc  Superadmin deletes a user/admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    await user.deleteOne();
    res.status(200).json({ message: 'User removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/users/my-students
// @desc  Admin views the students who have filed complaints in their category
const getMyCategoryStudents = async (req, res) => {
  try {
    const studentIds = await Complaint.distinct('student', { category: req.user.category });
    const students = await User.find({ _id: { $in: studentIds } }).select('-password');
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUsers, createAdmin, updateUser, deleteUser, getMyCategoryStudents };
