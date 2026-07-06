const request = require('supertest');
const app = require('../src/server');
const prisma = require('../src/config/database');

// Mock user data
const testUser = {
  email: 'testuser@example.com',
  password: 'password123',
  name: 'Test User',
};

let authToken;
let testTripId;

describe('Trip Endpoints', () => {
  beforeAll(async () => {
    // Register test user
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send(testUser);

    authToken = registerRes.body.data.token;
  });

  afterAll(async () => {
    // Cleanup: delete test user
    await prisma.user.deleteMany({
      where: { email: testUser.email },
    });
  });

  describe('POST /api/v1/trips', () => {
    it('should create a new trip', async () => {
      const tripData = {
        title: 'Summer Vacation',
        description: 'Amazing trip to Bali',
        startDate: '2024-07-01T00:00:00Z',
        endDate: '2024-07-10T00:00:00Z',
        location: 'Bali, Indonesia',
      };

      const res = await request(app)
        .post('/api/v1/trips')
        .set('Authorization', `Bearer ${authToken}`)
        .send(tripData);

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.title).toBe(tripData.title);

      testTripId = res.body.data.id;
    });

    it('should return 400 for missing required fields', async () => {
      const res = await request(app)
        .post('/api/v1/trips')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          description: 'No title and date',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('success', false);
    });

    it('should return 401 without token', async () => {
      const res = await request(app)
        .post('/api/v1/trips')
        .send({
          title: 'Test Trip',
          startDate: '2024-07-01T00:00:00Z',
          location: 'Test Location',
        });

      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/v1/trips', () => {
    it('should get all trips with pagination', async () => {
      const res = await request(app)
        .get('/api/v1/trips')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body.data).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('pagination');
      expect(res.body.data.pagination).toHaveProperty('page');
      expect(res.body.data.pagination).toHaveProperty('limit');
      expect(res.body.data.pagination).toHaveProperty('total');
    });

    it('should support pagination parameters', async () => {
      const res = await request(app)
        .get('/api/v1/trips?page=1&limit=5')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.pagination.limit).toBe(5);
      expect(res.body.data.pagination.page).toBe(1);
    });

    it('should support location filter', async () => {
      const res = await request(app)
        .get('/api/v1/trips?location=Bali')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.data.every((trip) =>
        trip.location.toLowerCase().includes('bali')
      )).toBe(true);
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/api/v1/trips');

      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/v1/trips/:id', () => {
    it('should get a single trip by ID', async () => {
      const res = await request(app)
        .get(`/api/v1/trips/${testTripId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.id).toBe(testTripId);
    });

    it('should return 404 for non-existent trip', async () => {
      const res = await request(app)
        .get('/api/v1/trips/invalid-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  describe('PATCH /api/v1/trips/:id', () => {
    it('should update a trip', async () => {
      const updateData = {
        title: 'Updated Summer Vacation',
        description: 'Updated description',
      };

      const res = await request(app)
        .patch(`/api/v1/trips/${testTripId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.title).toBe(updateData.title);
    });

    it('should return 404 for non-existent trip', async () => {
      const res = await request(app)
        .patch('/api/v1/trips/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'New Title' });

      expect(res.statusCode).toBe(404);
    });
  });

  describe('DELETE /api/v1/trips/:id', () => {
    it('should delete a trip', async () => {
      const res = await request(app)
        .delete(`/api/v1/trips/${testTripId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);

      // Verify deletion
      const getRes = await request(app)
        .get(`/api/v1/trips/${testTripId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(getRes.statusCode).toBe(404);
    });

    it('should return 404 for non-existent trip', async () => {
      const res = await request(app)
        .delete('/api/v1/trips/invalid-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
