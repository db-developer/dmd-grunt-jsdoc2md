/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "mkdir": creates build/ and dist/.
 */

module.exports = function ( grunt, options ) {
  return {
    all: {
      options: {
        mode:   0o777,
        create: [
          options.BUILDDIR,
          options.DISTDIR
        ]
      }
    }
  }
};
