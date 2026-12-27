import express from 'express';
import { describe, it } from 'mocha';
import { expect } from 'chai';
import request from 'supertest';
import app from '../src/app.js';
import AppError from '../src/errors/AppError.js';
import errorHandler from '../src/middlewares/errorHandler.js';

describe('Error handling and request logging', () => {
  it('should include X-Request-Id header on responses', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).to.equal(200);
    expect(response.headers['x-request-id']).to.be.a('string').and.not.empty;
  });

  it('should return 404 JSON for unknown routes', async () => {
    const response = await request(app).get('/api/unknown');

    expect(response.status).to.equal(404);
    expect(response.body).to.deep.equal({
      success: false,
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Route not found',
      },
    });
  });

  it('should return 400 JSON for invalid JSON payload', async () => {
    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{ invalid json');

    expect(response.status).to.equal(400);
    expect(response.body).to.deep.equal({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Invalid JSON payload',
      },
    });
  });

  it('should return 413 JSON for oversized payload', async () => {
    const largePayload = JSON.stringify({ data: 'a'.repeat(120 * 1024) });
    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send(largePayload);

    expect(response.status).to.equal(413);
    expect(response.body).to.deep.equal({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload is too large',
      },
    });
  });

  it('should return 415 JSON for unsupported charset', async () => {
    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json; charset=iso-8859-1')
      .send('{}');

    expect(response.status).to.equal(415);
    expect(response.body).to.deep.equal({
      success: false,
      error: {
        code: 'UNSUPPORTED_ENCODING',
        message: 'Unsupported content encoding or charset',
      },
    });
  });

  it('should handle AppError with its status code and error code', async () => {
    const testApp = express();
    testApp.get('/app-error', () => {
      throw new AppError('Note not found', 404, 'NOTE_NOT_FOUND');
    });
    testApp.use(errorHandler);

    const response = await request(testApp).get('/app-error');

    expect(response.status).to.equal(404);
    expect(response.body).to.deep.equal({
      success: false,
      error: {
        code: 'NOTE_NOT_FOUND',
        message: 'Note not found',
      },
    });
  });

  it('should return 500 JSON and hide internal details for unexpected errors', async () => {
    const testApp = express();
    testApp.get('/crash', () => {
      throw new Error('Sensitive database password leak');
    });
    testApp.use(errorHandler);

    const response = await request(testApp).get('/crash');

    expect(response.status).to.equal(500);
    expect(response.body).to.deep.equal({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
      },
    });
    expect(JSON.stringify(response.body)).to.not.include('password');
  });
});
