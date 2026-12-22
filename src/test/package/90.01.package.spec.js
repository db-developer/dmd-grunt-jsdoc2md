/**
 *  src/test/package/90.01.package.spec.js: dmd-grunt-jsdoc2md
 *
 *  Test of the packed package: 'grunt test_package' packs build/ into
 *  dist/ and installs the tgz into src/test/tmp/package/. This test checks
 *  that the installed package finds its partials and helpers, ships a
 *  readable entry module, its license and the third-party notice for dmd,
 *  and renders the API index
 *  with the render cases of the source tree (src/test/lib/00.00.render.js).
 *  It does not run with 'grunt test'.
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

  it( "Entry module should be readable: not minified, no source map, with its doc comments (#160)", () => {
    const code = fs.readFileSync( path.join( PLUGIN, "lib", "index.js" ), "utf8" );
    expect( code ).not.to.contain( "sourceMappingURL" );
    expect( code ).to.contain( "/**" );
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

  it( "Package should ship 'LICENSE' with the MIT license of this package only", () => {
    const license = fs.readFileSync( path.join( PLUGIN, "LICENSE" ), "utf8" );
    expect( license.startsWith( "MIT License" )).to.be( true );
    expect( license ).not.to.contain( "Third-party notice" );
    expect( license ).not.to.contain( "Lloyd Brookes" );
  });

  it( "Package should ship the third-party notice for dmd in 'THIRD-PARTY-NOTICES.md'", () => {
    const notice = fs.readFileSync( path.join( PLUGIN, "THIRD-PARTY-NOTICES.md" ), "utf8" );
    expect( notice ).to.contain( "https://github.com/jsdoc2md/dmd" );
    expect( notice ).to.contain( "Copyright (c) 2014-2024 Lloyd Brookes" );
  });

});

describeRender( "90.01.package.spec.js - Rendering the API index with the installed package", PLUGIN );
