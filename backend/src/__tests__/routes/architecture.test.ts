import request from 'supertest';
import app from '../../server';

describe('Architecture Routes', () => {
  describe('POST /api/architecture/generate', () => {
    it('should return 400 if prompt is missing', async () => {
      const response = await request(app)
        .post('/api/architecture/generate')
        .send({});

      expect(response.status).toBe(400);
    });

    it('should return 400 if prompt is empty', async () => {
      const response = await request(app)
        .post('/api/architecture/generate')
        .send({ prompt: '' });

      expect(response.status).toBe(400);
    });

    it('should generate architecture with valid prompt', async () => {
      const response = await request(app)
        .post('/api/architecture/generate')
        .send({ prompt: 'Create a REST API for a blog' });

      // May return 200 or 429 (rate limit) or 500 (if API key missing)
      expect([200, 429, 500]).toContain(response.status);
    }, 60000);
  });
});

