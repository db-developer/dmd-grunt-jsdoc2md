/**
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  ESLint flat config of the whole code base: every file is CommonJS;
 *  sections for the production code, the Handlebars helpers, the tests and
 *  the tool and Grunt configuration.
 */
const js       = require( "@eslint/js" );
const globals  = require( "globals" );

module.exports = [
  // global ignores: an object with nothing but "ignores" applies to every
  // other object (node_modules/ is ignored by default; *.xxxx.js are local
  // scratch files, see .gitignore)
  {
    ignores: [
      "build/**",
      "dist/**",
      "src/test/tmp/**",
      "src/**/*.xxxx.js"
    ]
  },
  js.configs.recommended,
  // every JavaScript file of the repository is CommonJS
  {
    languageOptions: {
      ecmaVersion:  2023,
      sourceType:   "commonjs"
    }
  },
  // production code: the dmd entry module and the Handlebars helpers run
  // in Node.js
  {
    files: [ "src/lib/**/*.js", "src/helpers/**/*.js" ],
    languageOptions: {
      globals: { ...globals.node }
    }
  },
  // Handlebars calls every helper with its arguments plus the options
  // object; the helpers keep the documented signature, used or not
  {
    files: [ "src/helpers/**/*.js" ],
    rules: {
      "no-unused-vars": [ "error", { args: "none" }]
    }
  },
  // tests: mocha in Node.js; callbacks keep the parameters of their
  // signature (e.g. "value" in then()), even when they are not used
  {
    files: [ "src/test/**/*.js" ],
    languageOptions: {
      globals: { ...globals.node, ...globals.mocha }
    },
    rules: {
      "no-unused-vars": [ "error", { args: "none" }]
    }
  },
  // tool and grunt configuration: run in Node.js; load-grunt-config calls
  // every task configuration with ( grunt, options ), used or not
  {
    files: [ "Gruntfile.js", ".config/**/*.js" ],
    languageOptions: {
      globals: { ...globals.node }
    },
    rules: {
      "no-unused-vars": [ "error", { args: "none" }]
    }
  }
];