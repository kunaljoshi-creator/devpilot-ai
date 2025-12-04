import request from 'supertest';
import app from '../../server';

describe('Projects Routes', () => {
  let projectId: string;

  describe('POST /api/projects/save', () => {
    it('should return 400 if name is missing', async () => {
      const response = await request(app)
        .post('/api/projects/save')
        .send({});

      expect(response.status).toBe(400);
    });

    it('should save a project with valid data', async () => {
      const response = await request(app)
        .post('/api/projects/save')
        .send({
          name: 'Test Project',
          description: 'Test description',
        });

      expect(response.status).toBe(201);
      expect(response.body.id).toBeDefined();
      expect(response.body.name).toBe('Test Project');
      projectId = response.body.id;
    });
  });

  describe('GET /api/projects/list', () => {
    it('should return list of projects', async () => {
      const response = await request(app).get('/api/projects/list');

      expect(response.status).toBe(200);
      expect(response.body.projects).toBeDefined();
      expect(Array.isArray(response.body.projects)).toBe(true);
    });
  });

  describe('GET /api/projects/:id', () => {
    it('should return 404 for non-existent project', async () => {
      const response = await request(app).get(
        '/api/projects/00000000-0000-0000-0000-000000000000'
      );

      expect(response.status).toBe(404);
    });

    it('should return project if it exists', async () => {
      if (!projectId) {
        // Create a project first
        const createResponse = await request(app)
          .post('/api/projects/save')
          .send({ name: 'Test Project' });
        projectId = createResponse.body.id;
      }

      const response = await request(app).get(`/api/projects/${projectId}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(projectId);
    });
  });
});

