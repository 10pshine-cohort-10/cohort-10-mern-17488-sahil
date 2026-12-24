import { Sequelize } from 'sequelize';
import config from './database.config.cjs';

const env = process.env.NODE_ENV || 'development';
const sequelize = new Sequelize(config[env]);

export default sequelize;
