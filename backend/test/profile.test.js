require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const Profile = require('../models/Profile');
const User = require('../models/User');
describe('Profile API', () => {
  const createdIds = [];
  const createdUserIds = [];
  const testSecret = 'test-secret-with-at-least-32-characters';
  const originalJwtSecret = process.env.JWT_SECRET;

  async function createAuthHeader(name, email, role = 'tenant') {
    const user = await User.create({
      name,
      email,
      password: 'StrongPass123!',
      role,
    });
    createdUserIds.push(user._id);
    return `Bearer ${jwt.sign({ id: user._id.toString() }, testSecret)}`;
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = testSecret;
    if (mongoose.connection.readyState === 0) {
      const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
      if (!uri) {
        throw new Error('MONGODB_URI is required to run integration tests');
      }
      await mongoose.connect(uri);
    }
  });

  afterEach(async () => {
    if (createdIds.length > 0) {
      await Profile.deleteMany({ _id: { $in: createdIds } });
      createdIds.length = 0;
    }
    if (createdUserIds.length > 0) {
      await User.deleteMany({ _id: { $in: createdUserIds } });
      createdUserIds.length = 0;
    }
  });

  afterAll(async () => {
    await mongoose.connection.close();
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  describe('POST /api/profiles', () => {
    test('creates a valid profile and returns 201', async () => {
      const authorization = await createAuthHeader('Amina Wanjiku', 'amina@example.com');
      const res = await request(app)
        .post('/api/profiles')
        .set('Authorization', authorization)
        .send({
          name: 'Amina Wanjiku',
          role: 'tenant',
          phone: '+254712345678',
          email: 'amina@example.com',
          location: 'Kilimani',
          budget: 55000,
          preferredHouseType: '2 Bedroom Apartment',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('_id');
      expect(res.body.name).toBe('Amina Wanjiku');
      expect(res.body.email).toBe('amina@example.com');
      createdIds.push(res.body._id);
    });

    test('rejects missing required fields with 400', async () => {
      const authorization = await createAuthHeader('Incomplete Profile', 'incomplete@example.com');
      const res = await request(app)
        .post('/api/profiles')
        .set('Authorization', authorization)
        .send({ name: 'Incomplete Profile' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects an invalid phone number with 400', async () => {
      const authorization = await createAuthHeader('Invalid User', 'invalid@example.com');
      const res = await request(app)
        .post('/api/profiles')
        .set('Authorization', authorization)
        .send({
          name: 'Invalid User',
          phone: '123',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/profiles', () => {
    test('retrieves profiles and hides email/phone from public callers', async () => {
      const authorization = await createAuthHeader(
        'David Otieno',
        'david@example.com',
        'landlord'
      );
      const createRes = await request(app)
        .post('/api/profiles')
        .set('Authorization', authorization)
        .send({
          name: 'David Otieno',
          role: 'landlord',
          phone: '+254723456789',
          email: 'david@example.com',
          location: 'Westlands',
        });

      expect(createRes.statusCode).toBe(201);
      createdIds.push(createRes.body._id);

      const listRes = await request(app).get('/api/profiles');
      expect(listRes.statusCode).toBe(200);
      expect(Array.isArray(listRes.body)).toBe(true);

      const match = listRes.body.find((p) => p._id === createRes.body._id);
      expect(match).toBeDefined();
      expect(match.name).toBe('David Otieno');
      expect(match.email).toBeUndefined();
      expect(match.phone).toBeUndefined();
    });

    test('returns 400 for an invalid profile ID', async () => {
      const res = await request(app).get('/api/profiles/not-a-valid-id');

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});