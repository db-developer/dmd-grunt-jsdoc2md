/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "jsonfile": writes build/package.json
 *  from the root package.json, without scripts and devDependencies.
 */

module.exports = function ( grunt, options ) {
  return {
    options: {
      templates: {
        pkgjson:  "package.json",
      }
    },
    build: {
      template:   "pkgjson",
      dest:       `${ options.BUILDDIR }/package.json`,
      merge: {
        "main":             "lib",
        "scripts":          undefined,
        "devDependencies":  undefined
      }
    }
  }
};
