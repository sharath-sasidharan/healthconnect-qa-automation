/**
 * Clears allure-results and allure-report so the next run produces
 * a report that shows only the current test run (no aggregated history).
 */
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const allureResults = path.join(projectRoot, 'allure-results');
const allureReport = path.join(projectRoot, 'allure-report');

function rmDir(dir) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach((file) => {
    const cur = path.join(dir, file);
    if (fs.lstatSync(cur).isDirectory()) {
      rmDir(cur);
    } else {
      fs.unlinkSync(cur);
    }
  });
  fs.rmdirSync(dir);
}

if (fs.existsSync(allureResults)) {
  rmDir(allureResults);
  console.log('Cleared allure-results (current run only).');
}
if (fs.existsSync(allureReport)) {
  rmDir(allureReport);
  console.log('Cleared allure-report.');
}
