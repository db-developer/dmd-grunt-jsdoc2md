/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Rollup configuration of the build: bundles the entry module as
 *  CommonJS. The task "call_rollup" (.config/grunt/call_rollup.js) passes
 *  the input and output file with its option "override", so the paths are
 *  defined in Gruntfile.js only.
 */
const commonjs  = require( "@rollup/plugin-commonjs" );

module.exports  = {
  output: {
    format:     "cjs"
  },
  plugins:      [ commonjs()]
};
