const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

const profileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name must be at most 100 characters'],
  },
  role: {
    type: String,
    required: [true, 'Role is required'],
    enum: {
      values: ['landlord', 'tenant'],
      message: 'Role must be either landlord or tenant',
    },
    default: 'tenant',
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [PHONE_REGEX, 'Please provide a valid phone number'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [EMAIL_REGEX, 'Please provide a valid email address'],
  },
  location: {
    type: String,
    trim: true,
    maxlength: [120, 'Location must be at most 120 characters'],
  },
  budget: {
    type: Number,
    min: [0, 'Budget cannot be negative'],
  },
  preferredHouseType: {
    type: String,
    trim: true,
    maxlength: [80, 'Preferred house type must be at most 80 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Profile', profileSchema);