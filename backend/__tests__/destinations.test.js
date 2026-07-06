const request = require('supertest');
const app = require('../src/server');
const prisma = require('../src/config/database');

const testUser = {
  email: 'desttest@example.com',
  password: 'password123',
  name: 'Dest Test User',
};

let authToken;
let testTripId;
let testDestinationId;

describe('Destination Endpoints', () => {
  beforeAll(async () => {
    // Register test user
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send(testUser);

    authToken = registerRes.body.data.token;

    // Create a test trip
    const tripRes = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Test Trip',
        startDate: '2024-07-01T00:00:00Z',
        location: 'Test Location',
      });

    testTripId = tripRes.body.data.id;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.user.deleteMany({
      where: { email: testUser.email },
    });
  });

  describe('POST /api/v1/destinations/trips/:tripId', () => {
    it('should add a destination to a trip', async () => {
      const destData = {
        name: 'Mount Bromo',
        description: 'Active volcano in East Java',
      };

      const res = await request(app)
        .post(`/api/v1/destinations/trips/${testTripId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(destData);

      expect(res.statusCode).toBe(201);
      expect(res.body.data.name).toBe(destData.name);

      testDestinationId = res.body.data.id;
    });

    it('should return 400 for missing name', async () => {
      const res = await request(app)
        .post(`/api/v1/destinations/trips/${testTripId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ description: 'No name' });

      expect(res.statusCode).toBe(400);
    });

    it('should return 404 for non-existent trip', async () => {
      const res = await request(app)
        .post('/api/v1/destinations/trips/invalid-trip')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Destination' });

      expect(res.statusCode).toBe(404);
    });
  });

  describe('GET /api/v1/destinations/trips/:tripId', () => {
    it('should get destinations for a trip', async () => {
      const res = await request(app)
        .get(`/api/v1/destinations/trips/${testTripId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('pagination');
    });

    it('should support pagination', async () => {
      const res = await request(app)
        .get(`/api/v1/destinations/trips/${testTripId}?page=1&limit=5`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.pagination.limit).toBe(5);
    });

    it('should return 404 for non-existent trip', async () => {
      const res = await request(app)
        .get('/api/v1/destinations/trips/invalid-trip')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  describe('PATCH /api/v1/destinations/:id', () => {
    it('should update a destination', async () => {
      const updateData = {
        name: 'Updated Mount Bromo',
      };

      const res = await request(app)
        .patch(`/api/v1/destinations/${testDestinationId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.name).toBe(updateData.name);
    });

    it('should return 404 for non-existent destination', async () => {
      const res = await request(app)
        .patch('/api/v1/destinations/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'New Name' });

      expect(res.statusCode).toBe(404);
    });
  });

  describe('DELETE /api/v1/destinations/:id', () => {
    it('should delete a destination', async () => {
      const res = await request(app)
        .delete(`/api/v1/destinations/${testDestinationId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
    });

    it('should return 404 for non-existent destination', async () => {
      const res = await request(app)
        .delete('/api/v1/destinations/invalid-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
