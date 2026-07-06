const request = require('supertest');
const app = require('../src/server');
const prisma = require('../src/config/database');

const testUser = {
  email: 'statstest@example.com',
  password: 'password123',
  name: 'Stats Test User',
};

let authToken;

describe('Stats Endpoints', () => {
  beforeAll(async () => {
    // Register test user
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send(testUser);

    authToken = registerRes.body.data.token;

    // Create test data
    await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Test Trip 1',
        startDate: '2024-07-01T00:00:00Z',
        location: 'Bali',
      });

    await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Test Trip 2',
        startDate: '2024-08-01T00:00:00Z',
        location: 'Jakarta',
      });
  });

  afterAll(async () => {
    // Cleanup
    await prisma.user.deleteMany({
      where: { email: testUser.email },
    });
  });

  describe('GET /api/v1/stats/summary', () => {
    it('should get statistics summary', async () => {
      const res = await request(app)
        .get('/api/v1/stats/summary')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body.data).toHaveProperty('totalTrips');
      expect(res.body.data).toHaveProperty('totalDestinations');
      expect(res.body.data).toHaveProperty('totalPhotos');
      expect(res.body.data).toHaveProperty('totalBucketList');
      expect(res.body.data).toHaveProperty('uniqueLocations');
      expect(res.body.data).toHaveProperty('recentTrips');
    });

    it('should have correct stats values', async () => {
      const res = await request(app)
        .get('/api/v1/stats/summary')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.totalTrips).toBeGreaterThanOrEqual(2);
      expect(Array.isArray(res.body.data.uniqueLocations)).toBe(true);
      expect(Array.isArray(res.body.data.recentTrips)).toBe(true);
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/api/v1/stats/summary');

      expect(res.statusCode).toBe(401);
    });
  });
});
