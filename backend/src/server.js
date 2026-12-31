import 'dotenv/config';
import app from './app.js';
import sequelize from './config/database.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    const jwtSecret = process.env.JWT_SECRET?.trim();
    if (!jwtSecret || jwtSecret === 'change-this-secret') {
      throw new Error('JWT_SECRET must be set to a unique non-empty value');
    }

    await sequelize.authenticate();
    logger.info('Connected to PostgreSQL');

    app.listen(PORT, () => {
      logger.info({ port: PORT }, 'Server started');
    });
  } catch (error) {
    logger.fatal({ error: error.message }, 'Failed to start server');
    process.exit(1);
  }
}

startServer();
