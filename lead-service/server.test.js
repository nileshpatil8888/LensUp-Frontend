'use strict';

/**
 * Lead Service — Integration tests
 * Uses Supertest to hit the Express routes with a mocked pg.Pool.
 */

jest.mock('pg', () => {
  const mockQuery = jest.fn();
  const mockRelease = jest.fn();
  const mockConnect = jest.fn().mockResolvedValue({
    query: mockQuery,
    release: mockRelease,
  });
  const MockPool = jest.fn().mockImplementation(() => ({
    connect: mockConnect,
    query: mockQuery,
  }));
  return { Pool: MockPool, _mockQuery: mockQuery, _mockConnect: mockConnect };
});

const request = require('supertest');

// Get mock references AFTER jest.mock
const pg = require('pg');
const mockQuery = pg._mockQuery;

// Import app AFTER mocking pg so the Pool constructor sees our mock
let app;
beforeAll(() => {
  // Suppress console output during tests
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  ({ app } = require('./server'));
});

afterAll(() => {
  jest.restoreAllMocks();
});

beforeEach(() => {
  mockQuery.mockReset();
});

// ---------------------------------------------------------------------------
// GET /api/leads/health
// ---------------------------------------------------------------------------
describe('GET /api/leads/health', () => {
  it('returns 200 with status UP', async () => {
    const res = await request(app).get('/api/leads/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('UP');
    expect(res.body.service).toBe('lead-service');
  });
});

// ---------------------------------------------------------------------------
// POST /api/leads
// ---------------------------------------------------------------------------
describe('POST /api/leads', () => {
  const validPayload = {
    name: 'Priya Sharma',
    email: 'priya@example.com',
    role: 'photographer',
    message: 'Looking forward to it!',
  };

  it('returns 201 on valid submission', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).post('/api/leads').send(validPayload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO early_access_leads'),
      ['Priya Sharma', 'priya@example.com', 'photographer', 'Looking forward to it!']
    );
  });

  it('returns 201 without optional message field', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post('/api/leads')
      .send({ name: 'Raj', email: 'raj@example.com', role: 'client' });
    expect(res.status).toBe(201);
    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO early_access_leads'),
      ['Raj', 'raj@example.com', 'client', null]
    );
  });

  it('returns 400 when name is missing', async () => {
    const res = await request(app)
      .post('/api/leads')
      .send({ email: 'x@example.com', role: 'client' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/name.*email.*role|required/i);
  });

  it('returns 400 when email is missing', async () => {
    const res = await request(app)
      .post('/api/leads')
      .send({ name: 'Raj', role: 'client' });
    expect(res.status).toBe(400);
  });

  it('returns 400 when role is missing', async () => {
    const res = await request(app)
      .post('/api/leads')
      .send({ name: 'Raj', email: 'raj@example.com' });
    expect(res.status).toBe(400);
  });

  it('returns 400 on invalid email format', async () => {
    const res = await request(app)
      .post('/api/leads')
      .send({ name: 'Raj', email: 'not-an-email', role: 'client' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/email/i);
  });

  it('returns 400 on invalid role value', async () => {
    const res = await request(app)
      .post('/api/leads')
      .send({ name: 'Raj', email: 'raj@example.com', role: 'admin' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/role/i);
  });

  it('returns 409 on duplicate email', async () => {
    const dupErr = new Error('duplicate key');
    dupErr.code = '23505';
    mockQuery.mockRejectedValueOnce(dupErr);

    const res = await request(app).post('/api/leads').send(validPayload);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it('returns 500 on unexpected database error', async () => {
    mockQuery.mockRejectedValueOnce(new Error('connection refused'));

    const res = await request(app).post('/api/leads').send(validPayload);
    expect(res.status).toBe(500);
    expect(res.body.error).toBeDefined();
  });

  it('sanitizes name and email (trims whitespace, lowercases email)', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    await request(app)
      .post('/api/leads')
      .send({ name: '  Priya  ', email: 'PRIYA@EXAMPLE.COM', role: 'client' });

    expect(mockQuery).toHaveBeenCalledWith(
      expect.any(String),
      ['Priya', 'priya@example.com', 'client', null]
    );
  });

  it('rejects requests with no Content-Type / empty body gracefully', async () => {
    const res = await request(app).post('/api/leads').send('');
    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// GET /api/leads/count
// ---------------------------------------------------------------------------
describe('GET /api/leads/count', () => {
  it('returns count from database', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ count: '42' }] });

    const res = await request(app).get('/api/leads/count');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(42);
  });

  it('returns 500 on database error', async () => {
    mockQuery.mockRejectedValueOnce(new Error('DB down'));

    const res = await request(app).get('/api/leads/count');
    expect(res.status).toBe(500);
  });
});

// ---------------------------------------------------------------------------
// Unknown routes
// ---------------------------------------------------------------------------
describe('Unknown routes', () => {
  it('returns 404 for GET /api/leads/unknown', async () => {
    const res = await request(app).get('/api/leads/unknown');
    expect(res.status).toBe(404);
  });
});
