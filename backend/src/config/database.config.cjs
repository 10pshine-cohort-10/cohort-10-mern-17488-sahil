require('dotenv/config');

if (process.env.DB_TEST_NAME && process.env.DB_TEST_NAME === process.env.DB_NAME) {
  throw new Error('DB_TEST_NAME must be different from DB_NAME');
}

const config = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  dialect: 'postgres',
  logging: false,
};

module.exports = {
  development: config,
  test: {
    ...config,
    database: process.env.DB_TEST_NAME,
  },
};
