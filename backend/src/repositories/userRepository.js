import User from '../models/User.js';

function createUser({ name, email, passwordHash }) {
  return User.create({
    name,
    email: email.toLowerCase(),
    password_hash: passwordHash,
  });
}

function findByEmail(email) {
  return User.findOne({
    where: { email: email.toLowerCase() },
  });
}

function findById(id) {
  return User.findByPk(id);
}

export default {
  createUser,
  findByEmail,
  findById,
};
