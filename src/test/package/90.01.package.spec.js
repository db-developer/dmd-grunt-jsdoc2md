/**
 *  src/test/package/90.01.package.spec.js: dmd-grunt-jsdoc2md
 *
 *  Test of the packed package: 'grunt test_package' packs build/ into
 *  dist/ and installs the tgz into src/test/tmp/package/. This test checks
 *  that the installed package finds its partials and helpers, and renders
 *  the API index with the render cases of the source tree
 *  (src/test/lib/00.00.render.js). It does not run with 'grunt test'.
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
const fs                 = require( "node:fs"   );
const path               = require( "node:path" );
const expect             = require( "expect.js" );
const { describeRender } = require( "../lib/00.00.render.js" );
const { name }           = require( "../../../package.json" );

/**
 *  The dmd plugin under test: the package installed from the tgz.
 *
 *  @type {string}
 */
const PLUGIN = path.resolve( __dirname, "../tmp/package/node_modules", name );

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
 *  Lists the names of the files below a directory, recursively, that end
 *  with a suffix.
 *
 *  @param  {string} dir    directory to list
 *  @param  {string} suffix file name suffix, e.g. ".hbs"
 *  @returns {Array<string>} sorted file names, without directories
 */
function listNames( dir, suffix ) {
  return fs.readdirSync( dir, { recursive: true })
           .filter(( file ) => file.endsWith( suffix ))
           .map(( file ) => path.basename( file ))
           .sort();
}

describe( "90.01.package.spec.js - Testing the installed package", () => {

  const partials = path.resolve( __dirname, "../../partials" );
  const helpers  = path.resolve( __dirname, "../../helpers"  );

  it( "Package should be installed in 'src/test/tmp/package/'", () => {
    expect( fs.existsSync( path.join( PLUGIN, "package.json" ))).to.be( true );
  });

  it( "Package should resolve its entry module through 'main'", () => {
    expect( require.resolve( PLUGIN )).to.be( path.join( PLUGIN, "lib", "index.js" ));
  });

  it( "Partial glob should match every partial of the source tree inside the package", () => {
    const files = expand( require( PLUGIN )().partial );
    expect( files.every(( file ) => file.startsWith( PLUGIN + path.sep ))).to.be( true );
    expect( files.map(( file ) => path.basename( file )).sort()).to.eql( listNames( partials, ".hbs" ));
  });

  it( "Helper glob should match every helper module of the source tree inside the package", () => {
    const files = expand( require( PLUGIN )().helper );
    expect( files.every(( file ) => file.startsWith( PLUGIN + path.sep ))).to.be( true );
    expect( files.map(( file ) => path.basename( file )).sort()).to.eql( listNames( helpers, ".js" ));
  });

});

describeRender( "90.01.package.spec.js - Rendering the API index with the installed package", PLUGIN );
