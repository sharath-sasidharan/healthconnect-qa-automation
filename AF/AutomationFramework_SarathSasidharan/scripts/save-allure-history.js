/**
 * Saves allure-report/history to allure-history so the next run
 * can restore it and Trend will show previous runs.
 * Run after: npx allure-commandline generate ...
 */
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const reportHistory = path.join(projectRoot, 'allure-report', 'history');
const allureHistory = path.join(projectRoot, 'allure-history');

if (!fs.existsSync(reportHistory)) {
  console.log('No allure-report/history yet (first run). Trend will show after the next run.');
  process.exit(0);
}

if (!fs.existsSync(allureHistory)) {
  fs.mkdirSync(allureHistory, { recursive: true });
}

fs.readdirSync(reportHistory).forEach((file) => {
  fs.copyFileSync(path.join(reportHistory, file), path.join(allureHistory, file));
});

console.log('Saved allure-report/history to allure-history (for Trend).');
