module.exports = require("next/jest")({ dir: "./" })({
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["@testing-library/jest-dom"],
  testMatch: ["**/*.unit.test.jsx"],
});
