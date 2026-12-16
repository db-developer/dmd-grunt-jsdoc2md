/**
 *  src/test/lib/90.00.render.spec.js: dmd-grunt-jsdoc2md
 *
 *  Integration test of the package entry point src/lib/index.js: renders
 *  the API index of the example sources in src/test/templates/ with
 *  jsdoc-to-markdown and dmd, the way grunt-jsdoc2md does, and compares
 *  the output with the expected files next to the sources. The render
 *  cases are shared with the test of the installed package
 *  (00.00.render.js).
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
const path               = require( "node:path"        );
const { describeRender } = require( "./00.00.render.js" );

/**
 *  The dmd plugin under test: the entry module in the source tree.
 *
 *  @type {string}
 */
const PLUGIN = path.resolve( __dirname, "../../lib" );

describeRender( "90.00.render.spec.js - Rendering the API index with jsdoc-to-markdown and dmd", PLUGIN );
