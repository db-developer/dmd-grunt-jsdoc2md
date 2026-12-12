/**
 *  src/test/lib/00.01.initial.spec.js: dmd-grunt-jsdoc2md
 *
 *  Initial tests - to be run in advance to any other test.
 *
 *//*
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */ // use nodes default assertions
const assert = require( "node:assert" );
const fs     = require( "node:fs"     );
const path   = require( "node:path"   );

/**
 *  Checks a version against a caret range of the form "^X.Y.Z" with X > 0:
 *  same major version and at least X.Y.Z.
 *
 *  @param  {string} version installed version, e.g. "7.1.1"
 *  @param  {string} range   caret range, e.g. "^7.1.1"
 *  @returns {boolean} true if the version satisfies the range
 *  @throws  {Error} if the range is not of the form "^X.Y.Z" with X > 0
 */
function satisfiesCaret( version, range ) {
  const match = /^\^([1-9]\d*)\.(\d+)\.(\d+)$/.exec( range );
  if ( ! match ) {
       throw new Error( `Unsupported range "${ range }", expected "^X.Y.Z" with X > 0` );
  }
  const minimum = match.slice( 1 ).map( Number );
  const actual  = version.split( "." ).map( Number );
  if ( actual[ 0 ] !== minimum[ 0 ]) { return false; }
  for ( let i = 1; i < 3; i++ ) {
        if ( actual[ i ] !== minimum[ i ]) { return actual[ i ] > minimum[ i ]; }
  }
  return true;
}

describe( "00.01.initial.spec.js", () => {
  describe( "Testing for prerequisites.", () => {
    it( "Check for availability of assertion library 'expect.js'", () => {
        assert.doesNotThrow(() => {
            require( "expect.js" );
        }, undefined, "Missing assertion framework 'expect.js'" );
    });
    // rollup is no direct devDependency: grunt-rollup installs it, and the
    // devDependencies @rollup/plugin-commonjs and @rollup/plugin-terser
    // need it as peer dependency. This checks a transitive prerequisite of
    // grunt-rollup; remove it when grunt-rollup is no longer used.
    it( "Check for availability of bundling library 'rollup'", () => {
        assert.doesNotThrow(() => {
            require( "rollup" );
        }, undefined, "Missing bundling framework 'rollup'" );
    });
    it( "Check for availability of rendering library 'jsdoc-to-markdown'", () => {
        assert.doesNotThrow(() => {
            require( "jsdoc-to-markdown" );
        }, undefined, "Missing rendering library 'jsdoc-to-markdown'" );
    });
    it( "Check that the installed 'dmd' satisfies the peer dependency range", () => {
        const pkg     = JSON.parse( fs.readFileSync( path.resolve( __dirname, "../../../package.json" ), "utf8" ));
        const range   = pkg.peerDependencies && pkg.peerDependencies.dmd;
        assert.ok( range, "Missing peer dependency 'dmd' in package.json" );
        // dmd does not export its package.json; read it next to its entry module
        const dmdpkg  = path.join( path.dirname( require.resolve( "dmd" )), "package.json" );
        const version = JSON.parse( fs.readFileSync( dmdpkg, "utf8" )).version;
        assert.ok( satisfiesCaret( version, range ), `Installed dmd ${ version } does not satisfy "${ range }"` );
    });
  });
});
