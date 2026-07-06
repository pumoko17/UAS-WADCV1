const request = require('supertest');
const app = require('../src/server');
const prisma = require('../src/config/database');

const testUser = {
  email: 'buckettest@example.com',
  password: 'password123',
  name: 'Bucket Test User',
};

let authToken;
let testBucketItemId;

describe('Bucket List Endpoints', () => {
  beforeAll(async () => {
    // Register test user
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send(testUser);

    authToken = registerRes.body.data.token;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.user.deleteMany({
      where: { email: testUser.email },
    });
  });

  describe('POST /api/v1/bucket-list', () => {
    it('should add destination to bucket list', async () => {
      const itemData = {
        name: 'Paris',
        description: 'Visit the Eiffel Tower',
      };

      const res = await request(app)
        .post('/api/v1/bucket-list')
        .set('Authorization', `Bearer ${authToken}`)
        .send(itemData);

      expect(res.statusCode).toBe(201);
      expect(res.body.data.name).toBe(itemData.name);

      testBucketItemId = res.body.data.id;
    });

    it('should return 400 for missing name', async () => {
      const res = await request(app)
        .post('/api/v1/bucket-list')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ description: 'No name' });

      expect(res.statusCode).toBe(400);
    });

    it('should return 409 for duplicate destination', async () => {
      const res = await request(app)
        .post('/api/v1/bucket-list')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Paris' });

      expect(res.statusCode).toBe(409);
    });

    it('should return 401 without token', async () => {
      const res = await request(app)
        .post('/api/v1/bucket-list')
        .send({ name: 'Tokyo' });

      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/v1/bucket-list', () => {
    it('should get bucket list with pagination', async () => {
      const res = await request(app)
        .get('/api/v1/bucket-list')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('pagination');
    });

    it('should support pagination parameters', async () => {
      const res = await request(app)
        .get('/api/v1/bucket-list?page=1&limit=5')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.pagination.limit).toBe(5);
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/api/v1/bucket-list');

      expect(res.statusCode).toBe(401);
    });
  });

  describe('DELETE /api/v1/bucket-list/:id', () => {
    it('should delete from bucket list', async () => {
      const res = await request(app)
        .delete(`/api/v1/bucket-list/${testBucketItemId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
    });

    it('should return 404 for non-existent item', async () => {
      const res = await request(app)
        .delete('/api/v1/bucket-list/invalid-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
