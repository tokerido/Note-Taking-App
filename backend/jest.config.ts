import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.ts'], // Match test files in the tests folder
  moduleFileExtensions: ['ts', 'js'],
  verbose: true,
};

export default config;