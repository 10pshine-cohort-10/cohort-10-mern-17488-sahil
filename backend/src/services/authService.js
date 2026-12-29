import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import AppError from '../errors/AppError.js';
import userRepository from '../repositories/userRepository.js';

const SALT_ROUNDS = 10;
const DEFAULT_JWT_EXPIRES_IN = '1d';

const DURATION_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

function getTokenLifetime() {
  const expiresIn = process.env.JWT_EXPIRES_IN?.trim() || DEFAULT_JWT_EXPIRES_IN;
  const match = /^(\d+)([smhd])$/.exec(expiresIn);
  if (!match) {
    return { expiresIn: DEFAULT_JWT_EXPIRES_IN, maxAgeMs: DURATION_MS.d };
  }

  return {
    expiresIn,
    maxAgeMs: Number(match[1]) * DURATION_MS[match[2]],
  };
}

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function createToken(userId, expiresIn) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn,
  });
}

async function register({ name, email, password }) {
  const normalizedEmail = email.toLowerCase();
  const existingUser = await userRepository.findByEmail(normalizedEmail);

  if (existingUser) {
    throw new AppError('Email already exists', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await userRepository.createUser({
      name,
      email: normalizedEmail,
      passwordHash,
    });
    return toPublicUser(user);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      throw new AppError('Email already exists', 409, 'EMAIL_EXISTS');
    }
    throw error;
  }
}

async function login({ email, password }) {
  const user = await userRepository.findByEmail(email.toLowerCase());

  if (!user) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const { expiresIn, maxAgeMs } = getTokenLifetime();
  const token = createToken(user.id, expiresIn);
  return { user: toPublicUser(user), token, maxAgeMs };
}

async function getCurrentUser(userId) {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return toPublicUser(user);
}

export default {
  register,
  login,
  getCurrentUser,
};
