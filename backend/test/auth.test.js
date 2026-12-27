import { afterEach, beforeEach, describe, it } from 'mocha';
import { expect } from 'chai';
import bcrypt from 'bcrypt';
import request from 'supertest';
import app from '../src/app.js';
import userRepository from '../src/repositories/userRepository.js';

describe('Auth endpoints', () => {
  const originalEnv = { ...process.env };
  const originalFindByEmail = userRepository.findByEmail;
  const originalFindById = userRepository.findById;
  const originalCreateUser = userRepository.createUser;

  let users;
  let nextId;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret-key';
    process.env.JWT_EXPIRES_IN = '1h';

    users = [];
    nextId = 1;

    userRepository.findByEmail = async (email) =>
      users.find((u) => u.email === email.toLowerCase()) || null;

    userRepository.findById = async (id) =>
      users.find((u) => u.id === id) || null;

    userRepository.createUser = async ({ name, email, passwordHash }) => {
      const user = {
        id: nextId++,
        name,
        email: email.toLowerCase(),
        password_hash: passwordHash,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      users.push(user);
      return user;
    };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    userRepository.findByEmail = originalFindByEmail;
    userRepository.findById = originalFindById;
    userRepository.createUser = originalCreateUser;
  });

  it('POST /api/auth/register creates a user without returning password_hash', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Sahil',
      email: 'SAHIL@example.com',
      password: 'password123',
    });

    expect(response.status).to.equal(201);
    expect(response.body.success).to.equal(true);
    expect(response.body.data.email).to.equal('sahil@example.com');
    expect(response.body.data).to.not.have.property('password_hash');
  });

  it('POST /api/auth/register rejects invalid input', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'S',
      email: 'not-an-email',
      password: '123',
    });

    expect(response.status).to.equal(400);
    expect(response.body.error.code).to.equal('VALIDATION_ERROR');
  });

  it('POST /api/auth/register rejects duplicate email', async () => {
    users.push({
      id: 1,
      name: 'Sahil',
      email: 'sahil@example.com',
      password_hash: 'hashed',
    });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Sahil',
      email: 'sahil@example.com',
      password: 'password123',
    });

    expect(response.status).to.equal(409);
    expect(response.body.error.code).to.equal('EMAIL_EXISTS');
  });

  it('POST /api/auth/login sets an HttpOnly cookie and returns public user', async () => {
    const hash = await bcrypt.hash('password123', 10);
    users.push({
      id: 1,
      name: 'Sahil',
      email: 'sahil@example.com',
      password_hash: hash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'sahil@example.com',
      password: 'password123',
    });

    expect(response.status).to.equal(200);
    expect(response.body.data).to.not.have.property('password_hash');
    const cookies = response.headers['set-cookie'] || [];
    expect(cookies.join(';')).to.include('HttpOnly');
    expect(cookies.join(';')).to.include('token=');
  });

  it('POST /api/auth/login rejects wrong password', async () => {
    const hash = await bcrypt.hash('password123', 10);
    users.push({
      id: 1,
      name: 'Sahil',
      email: 'sahil@example.com',
      password_hash: hash,
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'sahil@example.com',
      password: 'wrongpassword',
    });

    expect(response.status).to.equal(401);
    expect(response.body.error.code).to.equal('INVALID_CREDENTIALS');
  });

  it('GET /api/auth/me requires authentication', async () => {
    const response = await request(app).get('/api/auth/me');

    expect(response.status).to.equal(401);
    expect(response.body.error.code).to.equal('UNAUTHORIZED');
  });

  it('GET /api/auth/me returns the logged-in user and logout clears cookie', async () => {
    const hash = await bcrypt.hash('password123', 10);
    users.push({
      id: 1,
      name: 'Sahil',
      email: 'sahil@example.com',
      password_hash: hash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const agent = request.agent(app);
    await agent.post('/api/auth/login').send({
      email: 'sahil@example.com',
      password: 'password123',
    });

    const meResponse = await agent.get('/api/auth/me');
    expect(meResponse.status).to.equal(200);
    expect(meResponse.body.data.email).to.equal('sahil@example.com');
    expect(meResponse.body.data).to.not.have.property('password_hash');

    const logoutResponse = await agent.post('/api/auth/logout');
    expect(logoutResponse.status).to.equal(200);

    const afterLogout = await agent.get('/api/auth/me');
    expect(afterLogout.status).to.equal(401);
  });
});
