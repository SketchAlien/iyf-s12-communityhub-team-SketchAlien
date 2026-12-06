const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const app = require('../src/app');

const originalJwtSecret = process.env.JWT_SECRET;

describe('Auth API', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  test('registers a user with a normalized email and returns a token', async () => {
    const user = {
      _id: 'user-id',
      name: 'Amina Wanjiku',
      email: 'amina@example.com',
      role: 'tenant',
    };
    jest.spyOn(User, 'findOne').mockResolvedValue(null);
    const createUser = jest.spyOn(User, 'create').mockResolvedValue(user);

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: ' Amina Wanjiku ',
        email: 'AMINA@example.com ',
        password: 'StrongPass123!',
      });

    expect(response.statusCode).toBe(201);
    expect(createUser).toHaveBeenCalledWith({
      name: 'Amina Wanjiku',
      email: 'amina@example.com',
      password: 'StrongPass123!',
      role: 'tenant',
    });
    expect(jwt.verify(response.body.token, process.env.JWT_SECRET)).toMatchObject({
      id: user._id,
      role: user.role,
    });
    expect(response.body.user).toEqual({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
    expect(response.body.user.password).toBeUndefined();
  });

  test('rejects registration without a name', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'amina@example.com', password: 'StrongPass123!' });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test('loads the hidden password and verifies it during login', async () => {
    const user = {
      _id: 'user-id',
      name: 'Amina Wanjiku',
      email: 'amina@example.com',
      role: 'tenant',
      comparePassword: jest.fn().mockResolvedValue(true),
    };
    const selectPassword = jest.fn().mockResolvedValue(user);
    jest.spyOn(User, 'findOne').mockReturnValue({ select: selectPassword });

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'AMINA@example.com', password: 'StrongPass123!' });

    expect(response.statusCode).toBe(200);
    expect(User.findOne).toHaveBeenCalledWith({ email: 'amina@example.com' });
    expect(selectPassword).toHaveBeenCalledWith('+password');
    expect(user.comparePassword).toHaveBeenCalledWith('StrongPass123!');
    expect(response.body.user.password).toBeUndefined();
  });
});
