/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "call_rollup": bundles the entry module
 *  src/lib/index.js into build/lib/ with the Rollup configuration in
 *  .config/rollup/; input and output file come from Gruntfile.js.
 */
const path      = require( "path" );

module.exports  = function ( grunt, options ) {
  const entrypoint  = "index.js";
  const src         = path.join( options.LIBDIR, entrypoint );
  const dest        = path.join( options.BUILDDIR, options.STRINGS.LIB, entrypoint );

  return {
    options: {
      config:     path.join( options.CONFDIR, options.STRINGS.ROLLUP, "rollup.config.js" )
    },
    build:  {
      options: {
        override: { input: src, output: { file: dest }}
      }
    }
  }
};
