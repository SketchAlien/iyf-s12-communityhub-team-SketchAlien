require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Profile = require('../models/Profile');
describe('Profile API', () => {
  const createdIds = [];

  beforeAll(async () => {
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
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/profiles', () => {
    test('creates a valid profile and returns 201', async () => {
      const res = await request(app)
        .post('/api/profiles')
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
      const res = await request(app)
        .post('/api/profiles')
        .send({ name: 'Incomplete Profile' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects invalid email, phone, or role with 400', async () => {
      const res = await request(app)
        .post('/api/profiles')
        .send({
          name: 'Invalid User',
          role: 'superuser',
          phone: '123',
          email: 'not-an-email',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/profiles', () => {
    test('retrieves profiles and hides email/phone from public callers', async () => {
      const createRes = await request(app)
        .post('/api/profiles')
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