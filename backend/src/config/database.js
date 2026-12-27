import { Sequelize } from 'sequelize';
import config from './database.config.cjs';

const env = process.env.NODE_ENV || 'development';

if (!Object.hasOwn(config, env)) {
  throw new Error(`Unsupported database environment: ${env}`);
}

const sequelize = new Sequelize(config[env]);

export default sequelize;
