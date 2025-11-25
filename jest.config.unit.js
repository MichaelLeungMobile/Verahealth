// Separate config for unit tests that don't need React Native
module.exports = {
  preset: 'ts-jest/presets/default',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.unit.js'],
  testMatch: ['**/__tests__/utils/**/*.test.[jt]s?(x)'],
  collectCoverageFrom: [
    'utils/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: {
        jsx: 'react',
      },
    }],
  },
  extensionsToTreatAsEsm: [],
};

