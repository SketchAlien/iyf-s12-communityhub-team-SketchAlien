const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Profile = require('../models/Profile');
const { optionalAuth, requireAuth } = require('../middleware/auth');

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
  const wantsContact = req.query.includeContact === 'true';
  const profileUserId = profile.userId && profile.userId.toString();
  return Boolean(
    wantsContact &&
    req.user &&
    profileUserId &&
    profileUserId === req.user.id
  );
}

function sanitizeProfile(profileDoc, includePII) {
  const obj = profileDoc.toObject ? profileDoc.toObject() : { ...profileDoc };
  delete obj.userId;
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

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const profiles = await Profile.find();
    const sanitized = profiles.map((p) => sanitizeProfile(p, canViewPII(req, p)));
    return res.status(200).json(sanitized);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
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

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = pickAllowedFields(req.body || {});
    data.name = req.user.name;
    data.email = req.user.email;
    data.role = req.user.role;
    data.userId = req.user.id;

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