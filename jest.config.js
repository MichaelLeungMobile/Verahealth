// Get jest-expo config and override problematic parts
const jestExpoPreset = require('jest-expo/jest-preset');

module.exports = {
  ...jestExpoPreset,
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
  ],
  setupFiles: ['<rootDir>/jest.setup.e2e.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.e2e.js'],
  // Only run E2E tests
  testMatch: ['**/__tests__/e2e/**/*.test.[jt]s?(x)'],
  collectCoverageFrom: [
    'screens/**/*.{ts,tsx}',
    'components/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/__tests__/**',
  ],
  moduleNameMapper: {
    ...jestExpoPreset.moduleNameMapper,
    '^@/(.*)$': '<rootDir>/$1',
    // Mock the problematic Expo runtime module
    '^expo/src/winter/runtime.native$': '<rootDir>/jest.setup.e2e.mock.js',
    '^expo/src/winter/installGlobal$': '<rootDir>/jest.setup.e2e.mock.js',
  },
  globals: {
    __DEV__: true,
  },
};

