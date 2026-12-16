/**
 *  src/test/dmd/90.02.dmd.spec.js: dmd-grunt-jsdoc2md
 *
 *  Test with the minimum dmd version: 'grunt test_dmd' installs the lower
 *  bound of the peer dependency range of dmd into src/test/tmp/dmd/. The
 *  partials use helpers and partials of dmd that are no documented dmd API,
 *  so the render cases of the source tree (src/test/lib/00.00.render.js)
 *  run with this dmd as well. It does not run with 'grunt test'.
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
const fs                   = require( "node:fs"   );
const path                 = require( "node:path" );
const expect               = require( "expect.js" );
const { describeRender }   = require( "../lib/00.00.render.js" );
const { peerDependencies } = require( "../../../package.json"   );

/**
 *  The dmd installed by 'grunt test_dmd'.
 *
 *  @type {string}
 */
const DMD    = path.resolve( __dirname, "../tmp/dmd/node_modules/dmd" );

/**
 *  The dmd plugin under test: the entry module in the source tree.
 *
 *  @type {string}
 */
const PLUGIN = path.resolve( __dirname, "../../lib" );

/**
 *  Returns the lower bound of a caret range of the form "^X.Y.Z".
 *
 *  @param  {string} range caret range, e.g. "^7.1.1"
 *  @returns {string} the minimum version, e.g. "7.1.1"
 *  @throws  {Error} if the range is not of the form "^X.Y.Z"
 */
function minimum( range ) {
  const match = /^\^(\d+\.\d+\.\d+)$/.exec( range );
  if ( ! match ) {
       throw new Error( `Unsupported range "${ range }", expected "^X.Y.Z"` );
  }
  return match[ 1 ];
}

/**
 *  Renders with the installed minimum dmd. jsdoc2md.render passes the same
 *  options to its own dmd.
 *
 *  @param  {Object} options dmd options, with the template data in 'data'
 *  @returns {Promise<string>} the rendered Markdown
 */
function render( options ) {
  return require( DMD )( options.data, options );
}

describe( "90.02.dmd.spec.js - Testing with the minimum dmd version", () => {

  it( "dmd should be installed in 'src/test/tmp/dmd/' in the minimum version of the peer dependency range", () => {
    const version = JSON.parse( fs.readFileSync( path.join( DMD, "package.json" ), "utf8" )).version;
    expect( version ).to.be( minimum( peerDependencies.dmd ));
  });

  it( "dmd should be loaded from 'src/test/tmp/dmd/', not from the devDependencies", () => {
    expect( require.resolve( DMD )).to.be( path.join( DMD, "index.js" ));
    expect( require.resolve( DMD )).not.to.be( require.resolve( "dmd" ));
  });

});

describeRender( "90.02.dmd.spec.js - Rendering the API index with the minimum dmd version", PLUGIN, render );
