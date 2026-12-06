const express = require('express');
const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Listing = require('../models/Listing');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

// GET /api/comments?postId=<listingId>
router.get('/', async (req, res) => {
  try {
    const { postId } = req.query;
    if (postId && !isValidId(postId)) {
      return res.status(400).json({ success: false, message: 'Invalid listing ID' });
    }

    const filter = postId ? { postId } : {};
    const comments = await Comment.find(filter).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch comments' });
  }
});

// CREATE a comment for a listing
router.post('/', requireAuth, async (req, res) => {
  try {
    const { postId, text } = req.body || {};

    if (typeof postId !== 'string' || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Listing ID and comment text are required',
      });
    }
    if (!isValidId(postId)) {
      return res.status(400).json({ success: false, message: 'Invalid listing ID' });
    }

    const listing = await Listing.findById(postId);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    const comment = await Comment.create({
      postId,
      author: req.user.name,
      userId: req.user.id,
      text: text.trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      data: comment,
    });
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: 'Failed to create comment' });
  }
});

// DELETE a comment
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid comment ID' });
    }

    const existingComment = await Comment.findById(req.params.id);
    if (!existingComment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }
    if (!existingComment.userId || existingComment.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own comments',
      });
    }

    const comment = await Comment.findByIdAndDelete(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
      data: comment,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete comment' });
  }
});

module.exports = router;
