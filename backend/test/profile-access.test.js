const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

jest.mock('../models/User');
jest.mock('../models/Profile', () => {
  const Profile = jest.fn(function MockProfile(data) {
    Object.assign(this, data);
    this._id = 'new-profile-id';
    this.save = jest.fn().mockResolvedValue(this);
    this.toObject = () => ({ _id: this._id, ...data });
  });
  Profile.find = jest.fn();
  Profile.findById = jest.fn();
  return Profile;
});

const User = require('../models/User');
const Profile = require('../models/Profile');
const profilesRouter = require('../routes/profiles');

const app = express();
app.use(express.json());
app.use('/api/profiles', profilesRouter);

const secret = 'test-secret-with-at-least-32-characters';
const ownerId = new mongoose.Types.ObjectId().toString();
const otherUserId = new mongoose.Types.ObjectId().toString();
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
const profile = {
  _id: 'profile-id',
  name: owner.name,
  email: owner.email,
  phone: '+254712345678',
  role: owner.role,
  userId: ownerId,
  toObject() {
    return {
      _id: this._id,
      name: this.name,
      email: this.email,
      phone: this.phone,
      role: this.role,
      userId: this.userId,
    };
  },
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
  Profile.find.mockResolvedValue([profile]);
});

afterAll(() => {
  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalJwtSecret;
  }
});

describe('Profile API access control', () => {
  test('does not trust caller-supplied headers to reveal contact details', async () => {
    const response = await request(app)
      .get('/api/profiles?includeContact=true')
      .set('x-user-role', 'admin')
      .set('x-user-email', owner.email);

    expect(response.status).toBe(200);
    expect(response.body[0].email).toBeUndefined();
    expect(response.body[0].phone).toBeUndefined();
  });

  test('reveals contact details only to the authenticated profile owner', async () => {
    const ownerResponse = await request(app)
      .get('/api/profiles?includeContact=true')
      .set('Authorization', authHeader(ownerId));
    const otherResponse = await request(app)
      .get('/api/profiles?includeContact=true')
      .set('Authorization', authHeader(otherUserId))
      .set('x-user-email', owner.email);

    expect(ownerResponse.body[0].email).toBe(owner.email);
    expect(ownerResponse.body[0].phone).toBe(profile.phone);
    expect(ownerResponse.body[0].userId).toBeUndefined();
    expect(otherResponse.body[0].email).toBeUndefined();
    expect(otherResponse.body[0].phone).toBeUndefined();
  });

  test('requires authentication to create a profile', async () => {
    const response = await request(app)
      .post('/api/profiles')
      .send({ name: owner.name, email: owner.email, phone: profile.phone });

    expect(response.status).toBe(401);
    expect(Profile).not.toHaveBeenCalled();
  });

  test('takes profile identity from the authenticated account', async () => {
    const response = await request(app)
      .post('/api/profiles')
      .set('Authorization', authHeader(ownerId))
      .send({
        name: 'Impersonated Name',
        email: 'someone-else@example.com',
        role: 'landlord',
        phone: profile.phone,
      });

    expect(response.status).toBe(201);
    expect(Profile).toHaveBeenCalledWith({
      name: owner.name,
      email: owner.email,
      role: owner.role,
      phone: profile.phone,
      userId: ownerId,
    });
    expect(response.body.email).toBe(owner.email);
  });
});
