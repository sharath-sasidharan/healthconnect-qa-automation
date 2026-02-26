# HealthConnect – Test Plan

**Project:** HealthConnect QA Automation  
**Version:** 1.0  
**Last updated:** February 2026

---

## 1. Introduction

### 1.1 Purpose
This test plan defines the scope, approach, and coverage for automated testing of the HealthConnect web application. It supports sanity and regression execution and aligns with the Playwright-based automation framework.

### 1.2 Scope
- **In scope:** Patient and doctor flows—authentication, registration, appointments, doctor search, payment processing, and medical records.
- **Out of scope:** Performance, load, and security testing (not part of current automation).

### 1.3 References
- Application under test: HealthConnect (web)
- Automation framework: Playwright + Node.js, Page Object Model
- Config: `test-data/testConfig.json`, `playwright.config.js`

---

## 2. Test Objectives

- Validate end-to-end user journeys for patients and doctors.
- Ensure login, registration, and critical business flows work as expected.
- Support repeatable sanity and regression runs with clear reporting (e.g. Allure).
- Maintain traceability between test cases and automation (test IDs and suite names).

---

## 3. Test Approach

- **Automation:** Playwright with JavaScript; Page Object Model for maintainability.
- **Test data:** Centralized in `test-data/` (testConfig, patients, doctors); dynamic data via helpers (e.g. random email).
- **Environments:** Base URL and timeouts configurable via `testConfig.json`.
- **Reporting:** Allure and/or Playwright HTML report; screenshots/videos on failure.

---

## 4. Test Suites Overview

| Suite ID | Suite Name           | Description                          | Spec Path / Area   |
|----------|----------------------|--------------------------------------|--------------------|
| Auth     | Login                | Patient/doctor login, invalid login  | tests/auth/        |
| Reg-P    | Patient Registration | New patient sign-up, validation      | tests/patient/      |
| Reg-D    | Doctor Registration  | New doctor sign-up, validation      | tests/doctor/      |
| Appt     | Appointments         | Book and view appointments           | tests/appointment/ |
| Search   | Doctor Search        | Search and filter doctors            | tests/search/      |
| Pay      | Payment Processing   | Payments, cards, cancel              | tests/payment/      |
| Records  | Medical Records      | View, filter, delete records         | tests/records/      |

---

## 5. Entry and Exit Criteria

- **Entry:** Application available at configured base URL; dependencies installed (`npm install`); Playwright browsers installed if required (`npx playwright install`).
- **Exit:** All planned tests executed; results and artifacts (reports, screenshots, videos) reviewed; defects logged and tracked.

---

## 6. Deliverables

- Automated test suites (code in `tests/`)
- Test plan (this document)
- Test suites matrix (see `TestSuites.csv` in this folder)
- Test execution reports (Allure / Playwright HTML)
- Failure artifacts (screenshots, videos) as configured

---

## 7. How to Run Tests

```bash
# Install dependencies
npm install

# Install browsers (if needed)
npx playwright install

# Run all tests
npx playwright test

# Run by project (e.g. Chromium only)
npx playwright test --project=chromium

# Run a specific suite (e.g. login)
npx playwright test tests/auth/login.spec.js
```

---

## 8. Allure Report (current run only)

The report is set up to show **only the latest test run** (no history), with **Environment**, **Executor**, and **Categories** populated.

- **Environment:** Base URL, Node, OS, run date (from `scripts/allure-metadata.js`).
- **Executor:** Build name, report name (local Playwright run).
- **Categories:** Failed tests grouped (e.g. Product defects, Test/automation defects).

**Commands:**

```bash
# Clear previous results, run tests, add metadata, generate report (current run only)
npm run allure:run

# Same but run only login tests (Chromium)
npm run allure:run:auth

# Or step by step:
npm run allure:clear                    # Clear so report = current run only
npx playwright test                      # Run tests
npm run allure:metadata                  # Add environment/executor/categories
npm run allure:generate                  # Generate report
npm run allure:open                      # Open report in browser
```

---

*For detailed test cases and IDs, refer to `TestSuites.csv` in this folder.*
