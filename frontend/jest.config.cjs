module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  testMatch: ['<rootDir>/test/**/*.test.{js,jsx}'],
  transform: {
    '^.+\\.jsx?$': 'babel-jest',
  },
  clearMocks: true,
};
