/**
 * Writes Allure metadata into allure-results so the report shows
 * Environment, Executor, and Categories.
 * Run after tests, before: npx allure-commandline generate allure-results -o allure-report --clean
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const projectRoot = path.resolve(__dirname, '..');
const allureResults = path.join(projectRoot, 'allure-results');

let testConfig = { baseURL: 'http://18.142.250.249:5000' };
try {
  testConfig = require(path.join(projectRoot, 'test-data', 'testConfig.json'));
} catch (_) {}

// Ensure allure-results exists (e.g. after running tests)
if (!fs.existsSync(allureResults)) {
  fs.mkdirSync(allureResults, { recursive: true });
}

// 0) Restore history for Trend (copy previous report history into allure-results/history)
const allureHistory = path.join(projectRoot, 'allure-history');
const resultsHistory = path.join(allureResults, 'history');
if (fs.existsSync(allureHistory)) {
  if (!fs.existsSync(resultsHistory)) {
    fs.mkdirSync(resultsHistory, { recursive: true });
  }
  fs.readdirSync(allureHistory).forEach((file) => {
    fs.copyFileSync(path.join(allureHistory, file), path.join(resultsHistory, file));
  });
  console.log('Restored allure-results/history for Trend.');
}

// 1) environment.properties – shown in ENVIRONMENT section
const envLines = [
  `Base URL=${testConfig.baseURL || 'N/A'}`,
  `Node=${process.version}`,
  `Platform=${os.platform()}`,
  `OS=${os.type()} ${os.release()}`,
  `Run date=${new Date().toISOString()}`,
];
fs.writeFileSync(path.join(allureResults, 'environment.properties'), envLines.join('\n'), 'utf8');
console.log('Wrote allure-results/environment.properties');

// 2) executor.json – shown in EXECUTORS section
const buildOrder = Math.floor(Date.now() / 1000);
const executor = {
  name: 'HealthConnect QA',
  type: 'local',
  buildName: `Playwright run ${new Date().toLocaleString()}`,
  buildOrder,
  reportName: 'HealthConnect Allure Report',
};
fs.writeFileSync(path.join(allureResults, 'executor.json'), JSON.stringify(executor, null, 2), 'utf8');
console.log('Wrote allure-results/executor.json');

// 3) categories.json – include Passed so Categories is not empty when all tests pass
const categories = [
  {
    name: 'Product defects',
    messageRegex: '.*',
    matchedStatuses: ['failed'],
  },
  {
    name: 'Test / automation defects',
    messageRegex: '.*',
    matchedStatuses: ['broken'],
  },
  {
    name: 'Skipped',
    messageRegex: '.*',
    matchedStatuses: ['skipped'],
  },
  {
    name: 'Passed',
    messageRegex: '.*',
    matchedStatuses: ['passed'],
  },
];
fs.writeFileSync(path.join(allureResults, 'categories.json'), JSON.stringify(categories, null, 2), 'utf8');
console.log('Wrote allure-results/categories.json');
