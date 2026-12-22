/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "eslint": lints the Gruntfile, .config/
 *  and src/ with the flat config in .config/eslint/.
 */
const GRUNTFILE   = "Gruntfile.js";

module.exports = function ( grunt, options ) {
 
  return {
    options: {
      overrideConfigFile: ".config/eslint/eslint.config.js"
    },
    target: [
      GRUNTFILE,
      `${ options.CONFDIR }/**/*.js`,
      `${ options.SRCDIR  }/**/*.js`,
      `!${ options.SRCDIR }/**/*.xxxx.js`,
      `!${ options.SRCDIR }/test/tmp/**`
    ]
  }
}
