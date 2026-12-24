import { describe, it, after } from 'mocha';
import { expect } from 'chai';
import { Sequelize } from 'sequelize';
import config from '../src/config/database.config.cjs';

describe('Database connection', () => {
  const sequelize = new Sequelize(config.test);

  after(async () => {
    await sequelize.close();
  });

  it('should connect to the test database', async () => {
    await sequelize.authenticate();
    const [result] = await sequelize.query('SELECT current_database() AS name');
    expect(result[0].name).to.equal(process.env.DB_TEST_NAME);
  });
});
