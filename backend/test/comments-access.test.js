const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

jest.mock('../models/User');
jest.mock('../models/Comment');
jest.mock('../models/Listing');

const User = require('../models/User');
const Comment = require('../models/Comment');
const Listing = require('../models/Listing');
const commentsRouter = require('../routes/comments');

const app = express();
app.use(express.json());
app.use('/api/comments', commentsRouter);

const secret = 'test-secret-with-at-least-32-characters';
const ownerId = new mongoose.Types.ObjectId().toString();
const otherUserId = new mongoose.Types.ObjectId().toString();
const listingId = new mongoose.Types.ObjectId().toString();
const commentId = new mongoose.Types.ObjectId().toString();
const owner = {
  _id: ownerId,
  name: 'Amina Wanjiku',
  email: 'amina@example.com',
  role: 'tenant',
};
const otherUser = {
  _id: otherUserId,
  name: 'David Otieno',
  email: 'david@example.com',
  role: 'tenant',
};
const comment = {
  _id: commentId,
  postId: listingId,
  userId: ownerId,
  author: owner.name,
  text: 'Is this still available?',
};

const originalJwtSecret = process.env.JWT_SECRET;

function authHeader(userId) {
  return `Bearer ${jwt.sign({ id: userId }, secret)}`;
}

beforeAll(() => {
  process.env.JWT_SECRET = secret;
});

beforeEach(() => {
  jest.clearAllMocks();
  User.findById.mockImplementation((id) => ({
    select: jest.fn().mockResolvedValue(id === ownerId ? owner : otherUser),
  }));
  Listing.findById.mockResolvedValue({ _id: listingId });
  Comment.create.mockResolvedValue(comment);
  Comment.findById.mockResolvedValue(comment);
  Comment.findByIdAndDelete.mockResolvedValue(comment);
});

afterAll(() => {
  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalJwtSecret;
  }
});

describe('Comment API access control', () => {
  test('requires authentication to create a comment', async () => {
    const response = await request(app)
      .post('/api/comments')
      .send({ postId: listingId, text: comment.text });

    expect(response.status).toBe(401);
    expect(Comment.create).not.toHaveBeenCalled();
  });

  test('uses the authenticated user as the comment author', async () => {
    const response = await request(app)
      .post('/api/comments')
      .set('Authorization', authHeader(ownerId))
      .send({ postId: listingId, author: 'Impersonated Name', text: comment.text });

    expect(response.status).toBe(201);
    expect(Comment.create).toHaveBeenCalledWith({
      postId: listingId,
      author: owner.name,
      userId: ownerId,
      text: comment.text,
    });
  });

  test('prevents users from deleting another user’s comment', async () => {
    const response = await request(app)
      .delete(`/api/comments/${commentId}`)
      .set('Authorization', authHeader(otherUserId));

    expect(response.status).toBe(403);
    expect(Comment.findByIdAndDelete).not.toHaveBeenCalled();
  });

  test('allows the comment owner to delete their comment', async () => {
    const response = await request(app)
      .delete(`/api/comments/${commentId}`)
      .set('Authorization', authHeader(ownerId));

    expect(response.status).toBe(200);
    expect(Comment.findByIdAndDelete).toHaveBeenCalledWith(commentId);
  });
});
