const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Profile = require('../models/Profile');

const ALLOWED_CREATE_FIELDS = [
  'name',
  'role',
  'phone',
  'email',
  'location',
  'budget',
  'preferredHouseType',
];

function pickAllowedFields(body) {
  const payload = {};
  for (const field of ALLOWED_CREATE_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
}

function canViewPII(req, profile) {
  const callerRole = req.header('x-user-role');
  const callerEmail = (req.header('x-user-email') || '').trim().toLowerCase();
  const wantsContact = req.query.includeContact === 'true';

  if (callerRole === 'admin') {
    return true;
  }
  if (wantsContact && callerEmail && profile.email && callerEmail === profile.email.toLowerCase()) {
    return true;
  }
  return false;
}

function sanitizeProfile(profileDoc, includePII) {
  const obj = profileDoc.toObject ? profileDoc.toObject() : { ...profileDoc };
  if (!includePII) {
    delete obj.email;
    delete obj.phone;
  }
  return obj;
}

function sendValidationError(res, err) {
  const messages = Object.values(err.errors || {}).map((e) => e.message);
  return res.status(400).json({
    success: false,
    message: messages.length ? messages.join(', ') : err.message || 'Validation failed',
  });
}

router.get('/', async (req, res, next) => {
  try {
    const profiles = await Profile.find();
    const sanitized = profiles.map((p) => sanitizeProfile(p, canViewPII(req, p)));
    return res.status(200).json(sanitized);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid profile ID',
      });
    }

    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    return res.status(200).json(sanitizeProfile(profile, canViewPII(req, profile)));
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid profile ID',
      });
    }
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const data = pickAllowedFields(req.body || {});
    if (data.role === undefined) {
      data.role = 'tenant';
    }

    const profile = new Profile(data);
    await profile.save();

    return res.status(201).json(sanitizeProfile(profile, true));
  } catch (err) {
    if (err.name === 'ValidationError') {
      return sendValidationError(res, err);
    }
    if (err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Invalid value for ${err.path}`,
      });
    }
    return next(err);
  }
});

module.exports = router;