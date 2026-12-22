// Karma configuration for the Angular (legacy) unit tests.
//
// Mirrors the built-in `@angular/build:karma` defaults but adds a
// machine-readable `json-summary` coverage reporter so CI can render a
// percentage report without scraping the console.
//
// Coverage reporters are only wired up when the `COVERAGE` env var is set
// (which CI pairs with `ng test --code-coverage`), so a plain `npm test`
// keeps the default fast, coverage-free behaviour.
const path = require('node:path');

const withCoverage = !!process.env.COVERAGE;

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-coverage'),
    ],
    client: {
      jasmine: {},
      clearContext: false,
    },
    jasmineHtmlReporter: {
      suppressAll: true,
    },
    coverageReporter: {
      dir: path.join(__dirname, 'coverage', 'expense-tracker'),
      subdir: '.',
      reporters: [
        { type: 'html' },
        { type: 'text-summary' },
        { type: 'json-summary', file: 'coverage-summary.json' },
        { type: 'lcovonly' },
      ],
    },
    reporters: withCoverage ? ['progress', 'coverage'] : ['progress'],
    browsers: ['ChromeHeadless'],
    customLaunchers: {
      ChromeHeadlessNoSandbox: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox', '--headless', '--disable-gpu', '--disable-dev-shm-usage'],
      },
    },
    restartOnFileChange: true,
  });
};
