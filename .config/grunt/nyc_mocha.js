/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "nyc_mocha": runs the mocha tests of the
 *  source tree with nyc coverage (100 % thresholds per file), the tests of
 *  the installed package (see task "test_package") and the tests with the
 *  minimum dmd version (see task "test_dmd"), both without coverage.
 */

// Note: This is used for running tests only!
module.exports = function ( grunt, options ) {
  const { DMD, PACKAGE, TEST } = options.STRINGS;
  // posix separators: the test directories are globbed
  const testdir                = options.TESTDIR.replace( /\\/g, "/" );
  const pkgtestdir             = options.PKGTESTDIR.replace( /\\/g, "/" );
  const dmdtestdir             = options.DMDTESTDIR.replace( /\\/g, "/" );
  const tmpdir                 = options.TMPDIR.replace( /\\/g, "/" );

  return {
    [ TEST ]: {
      src: `./${ testdir }/**/*.spec.js`,             // test suite to run...
      options: {
        nyc: {
          coverage: {                                 // report nyc coverage results
            dir:          "dist/coverage",            // ... to folder
            reporter:     [                           // ... using reporters
                            "html", "json", "lcov",
                            "text-summary"
                          ],
            check:        true,
            perfile:      true,
            branches:     100,
            functions:    100,
            lines:        100,
            statements:   100
          },
          // don't measure coverage here
          excludes:       [ ".config/**/*.js", "src/test/**/*.js" ],
          requires:       [ "grunt-nyc-mocha/scripts/sourcemapsupport" ]
        },
        mocha: {
          color:          true                        // force colored output
        }
      }
    },
    [ PACKAGE ]: {
      src: `./${ pkgtestdir }/**/*.spec.js`,          // tests of the installed package
      options: {
        nyc: {
          coverage: {                                 // no thresholds: the installed
            dir:          `${ tmpdir }/coverage`,     // ... package is not measured;
            reporter:     [ "text-summary" ]          // keep dist/coverage/ untouched
          },
          excludes:       [ ".config/**/*.js", "src/test/**/*.js" ]
        },
        mocha: {
          color:          true                        // force colored output
        }
      }
    },
    [ DMD ]: {
      src: `./${ dmdtestdir }/**/*.spec.js`,          // tests with the minimum dmd version
      options: {
        nyc: {
          coverage: {                                 // no thresholds: only the
            dir:          `${ tmpdir }/coverage`,     // ... render cases run;
            reporter:     [ "text-summary" ]          // keep dist/coverage/ untouched
          },
          excludes:       [ ".config/**/*.js", "src/test/**/*.js" ]
        },
        mocha: {
          color:          true                        // force colored output
        }
      }
    }
  }
};
