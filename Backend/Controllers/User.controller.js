import User from '../Models/User.model.js';
import { serverError } from '../utils/httpError.js';
import { normalizePkPhone } from '../utils/validators.js';

// GET ALL USERS (admin only)
export async function getAllUsers(req, res) {
  try {
    const users = await User.find().select('-passwordHash');
    res.status(200).json({ users });
  } catch (err) {
    serverError(res, err);
  }
}

// GET USER BY ID
export async function getUserById(req, res) {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ user });
  } catch (err) {
    serverError(res, err);
  }
}

// UPDATE USER
export async function updateUser(req, res) {
  try {
    const { name, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone: normalizePkPhone(phone) },
      { new: true }
    ).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User updated', user });
  } catch (err) {
    serverError(res, err);
  }
}

// DELETE USER (admin only)
export async function deleteUser(req, res) {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User deleted' });
  } catch (err) {
    serverError(res, err);
  }
}