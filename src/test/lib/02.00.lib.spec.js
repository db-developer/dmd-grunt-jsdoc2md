/**
 *  src/test/lib/02.00.lib.spec.js: dmd-grunt-jsdoc2md
 *
 *  Tests of the dmd entry module src/lib/index.js.
 *
 *//*
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
const fs     = require( "node:fs"   );
const path   = require( "node:path" );
const expect = require( "expect.js" );
const lib    = require( "../../lib/index" );

/**
 *  Expands a glob of the dmd template configuration the way dmd does
 *  (file-set converts backslashes to slashes before globbing).
 *
 *  @param  {string} pattern glob of the template configuration
 *  @returns {Array<string>} sorted, resolved paths of the matched files
 */
function expand( pattern ) {
  return fs.globSync( pattern.replace( /\\/g, "/" ))
           .map(( file ) => path.resolve( file ))
           .sort();
}

/**
 *  Lists the files below a directory, recursively, that end with a suffix.
 *
 *  @param  {string} dir    directory to list
 *  @param  {string} suffix file name suffix, e.g. ".hbs"
 *  @returns {Array<string>} sorted, resolved paths of the files
 */
function listFiles( dir, suffix ) {
  return fs.readdirSync( dir, { recursive: true })
           .filter(( file ) => file.endsWith( suffix ))
           .map(( file ) => path.resolve( dir, file ))
           .sort();
}

describe( "02.00.lib.spec.js - Testing module 'lib/index.js'", () => {

  describe( "Testing exports of module 'lib'", () => {

    it( "Module should export a function", () => {
      expect( lib ).not.to.be( undefined );
      expect( lib ).to.be.a( "function" );
    });

    it( "Calling module function should return an object", () => {
      const result = lib();
      expect( result ).to.be.an( "object" );
    });

    it( "Returned object should expose 'partial' property", () => {
      const result = lib();
      expect( result.partial ).not.to.be( undefined );
      expect( result.partial ).to.be.a( "string" );
    });

    it( "Returned object should expose 'helper' property", () => {
      const result = lib();
      expect( result.helper ).not.to.be( undefined );
      expect( result.helper ).to.be.a( "string" );
    });

    it( "Partial path should point to Handlebars partials", () => {
      const result = lib();
      expect( result.partial ).to.contain( "/partials/" );
      expect( result.partial ).to.contain( "*.hbs" );
    });

    it( "Helper path should point to helper modules", () => {
      const result = lib();
      expect( result.helper ).to.contain( "/helpers/" );
      expect( result.helper ).to.contain( "*.js" );
    });

  });

  describe( "Testing the files matched by the globs", () => {

    const partials = path.resolve( __dirname, "../../partials" );
    const helpers  = path.resolve( __dirname, "../../helpers"  );

    it( "Partial glob should match every partial, including subfolders", () => {
      const expected = listFiles( partials, ".hbs" );
      expect( expected.length ).to.be.greaterThan( 1 );
      expect( expand( lib().partial )).to.eql( expected );
    });

    it( "Partial names (file names without '.hbs') should be unique", () => {
      const names = expand( lib().partial ).map(( file ) => path.basename( file, ".hbs" ));
      expect( new Set( names ).size ).to.be( names.length );
    });

    it( "Helper glob should match every helper module", () => {
      const expected = listFiles( helpers, ".js" );
      expect( expected.length ).to.be.greaterThan( 0 );
      expect( expand( lib().helper )).to.eql( expected );
    });

  });
});
