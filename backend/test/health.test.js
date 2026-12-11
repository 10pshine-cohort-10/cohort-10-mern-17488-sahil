import { describe, it } from 'mocha';
import { expect } from 'chai';
import request from 'supertest';
import app from '../src/app.js';

describe('GET /api/health', () => {
  it('should return 200 and a success message', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).to.equal(200);

    expect(response.body).to.deep.equal({
      success: true,
      message: 'Server is running',
    });
  });
});
