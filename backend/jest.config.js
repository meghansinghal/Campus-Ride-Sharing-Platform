module.exports = {
  testEnvironment: "node",
  verbose: true,

  // Enable coverage
  collectCoverage: true,

  // Only collect coverage from backend source files
  collectCoverageFrom: [
    "src/**/*.js",

    // Ignore configs & bootstrap files
    "!src/config/database.js",
    "!src/app.js",

    // Important: ignore accidental jest.config.js inside src/
    "!src/jest.config.js"
  ],

  coveragePathIgnorePatterns: [
    "src/config/database.js",
    "src/app.js",
    "src/jest.config.js"
  ],

  // Global thresholds required by your CI
  coverageThreshold: {
    global: {
      statements: 75,
      branches: 75,
      functions: 75,
      lines: 75
    }
  },

  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1"
  }
};
