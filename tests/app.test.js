const request = require('supertest');
const app = require('../src/app'); // Import the app without starting the server

describe('Portfolio Management System API', () => {
  describe('Health Checks', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('OK');
      expect(res.body.service).toEqual('Portfolio Management System');
    });

    it('should return ready status', async () => {
      const res = await request(app).get('/ready');
      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('READY');
    });
  });

  describe('API Endpoints', () => {
    it('should return API information', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toEqual(200);
      expect(res.body.message).toContain('Portfolio Management System');
    });

    it('should return projects list', async () => {
      const res = await request(app).get('/api/v1/projects');
      expect(res.statusCode).toEqual(200);
      expect(res.body.count).toBeGreaterThan(0);
      expect(Array.isArray(res.body.projects)).toBe(true);
    });

    it('should return education data', async () => {
      const res = await request(app).get('/api/v1/education');
      expect(res.statusCode).toEqual(200);
      expect(res.body.count).toBeGreaterThan(0);
      expect(Array.isArray(res.body.education)).toBe(true);
    });

    it('should return dashboard summary', async () => {
      const res = await request(app).get('/api/v1/dashboard');
      expect(res.statusCode).toEqual(200);
      expect(res.body.summary.total_projects).toBeGreaterThan(0);
    });

    it('should return specific project by ID', async () => {
      const res = await request(app).get('/api/v1/projects/1');
      expect(res.statusCode).toEqual(200);
      expect(res.body.id).toEqual(1);
      expect(res.body.name).toEqual('Recent Project');
    });

    it('should return 404 for non-existent project', async () => {
      const res = await request(app).get('/api/v1/projects/999');
      expect(res.statusCode).toEqual(404);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for unknown endpoints', async () => {
      const res = await request(app).get('/unknown-endpoint');
      expect(res.statusCode).toEqual(404);
      expect(res.body.error).toEqual('Endpoint not found');
    });
  });
});
