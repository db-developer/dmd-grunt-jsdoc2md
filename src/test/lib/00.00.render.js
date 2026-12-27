/**
 *  src/test/lib/00.00.render.js: dmd-grunt-jsdoc2md
 *
 *  Shared test helper: the render cases of the API index. They render the
 *  example sources in src/test/templates/ with jsdoc-to-markdown and dmd,
 *  the way grunt-jsdoc2md does, and compare the output with the expected
 *  files next to the sources. The same cases run against the source tree
 *  (90.00.render.spec.js), against the installed package
 *  (src/test/package/90.01.package.spec.js) and with the minimum dmd
 *  version of the peer dependency (src/test/dmd/90.02.dmd.spec.js).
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
const fs       = require( "node:fs"   );
const path     = require( "node:path" );
const expect   = require( "expect.js" );
const jsdoc2md = require( "jsdoc-to-markdown" );

/**
 *  Directory of the example sources and the expected output.
 *
 *  @type {string}
 */
const TEMPLATEDIR = path.resolve( __dirname, "../templates" );

/**
 *  Example sources, each with the path of its rendered Markdown file.
 *
 *  @type {Array<{ file: string, href: string }>}
 */
const SOURCES     = [
  { file: "alpha.js", href: "lib/alpha.md" },
  { file: "beta.js",  href: "lib/beta.md"  },
  { file: "delta.js",   href: "lib/delta.md"   },
  { file: "epsilon.js", href: "lib/epsilon.md" },
  { file: "eta.js",     href: "lib/eta.md"     },
  { file: "gamma.js",   href: "lib/gamma.md"   },
  { file: "zeta.js",    href: "lib/zeta.md"    }
];

/**
 *  An example source without modules: global symbols only (#168).
 *
 *  @type {Array<{ file: string, href: string }>}
 */
const GLOBALS     = [
  { file: "epsilon.js", href: "lib/epsilon.md" }
];

/**
 *  A user template that renders the member index of each module with the
 *  partial 'api-member-index'.
 *
 *  @type {string}
 */
const MEMBERINDEX = "{{#modules}}{{>api-member-index}}{{/modules}}";

/**
 *  A user template that renders the HTML signature link of each function
 *  with the partial 'api-sig-link-html', one per line.
 *
 *  @type {string}
 */
const SIGLINKHTML = "{{#functions}}{{>api-sig-link-html}}\n{{/functions}}";

/**
 *  README example of the helper 'indexLinks' (#191): the inline links of
 *  a module description, with the page in front of each anchor.
 *
 *  @type {string}
 */
const INDEXLINKS  = "{{#module name=\"eta\"}}" +
                    "{{#indexLinks (inlineLinks description)}}{{{this}}}{{else}}{{anchorName}}{{/indexLinks}}" +
                    "{{/module}}";

/**
 *  README example of the helper 'indexLinks' (#191): the url of dmd's
 *  'link' block, with the page in front of the anchor.
 *
 *  @type {string}
 */
const INDEXURL    = "{{#link \"module:delta--Timer\"}}" +
                    "[{{name}}]({{#indexLinks url}}{{{this}}}{{else}}{{anchorName}}{{/indexLinks}})" +
                    "{{/link}}";

/**
 *  README example of the helper 'indexLinks' (#191): without the
 *  {{else}} block, the helper throws.
 *
 *  @type {string}
 */
const INDEXNOELSE = "{{#module name=\"eta\"}}" +
                    "{{#indexLinks (inlineLinks description)}}{{{this}}}{{/indexLinks}}" +
                    "{{/module}}";

/**
 *  The address of the README section of the helper 'indexLinks', as its
 *  error messages give it.
 *
 *  @type {string}
 */
const README      = "https://github.com/db-developer/dmd-grunt-jsdoc2md#the-helper-indexlinks";

/**
 *  Collects the template data of the example sources the way
 *  grunt-jsdoc2md does: one call per source file, meta.href set to the
 *  rendered Markdown file, all data merged into one array.
 *
 *  @param  {Array<{ file: string, href: string }>} sources the example
 *          sources, default SOURCES
 *  @returns {Promise<Array<Object>>} the merged template data
 */
async function collectData( sources = SOURCES ) {
  const data = [ ];
  for ( const source of sources ) {
        const elements = await jsdoc2md.getTemplateData({ files: path.join( TEMPLATEDIR, source.file ) });
        for ( const element of elements ) {
              if ( element.meta ) { element.meta.href = source.href; }
        }
        data.push( ...elements );
  }
  return data;
}

/**
 *  Renders the API index with a dmd plugin. Each call gets its own copy of
 *  the data, so the renders do not affect each other.
 *
 *  @param  {Function}      render   render function: jsdoc2md.render or a
 *                                   function that passes the options to dmd
 *  @param  {string}        plugin   path of the dmd plugin under test
 *  @param  {Array<Object>} data     the merged template data
 *  @param  {Object}        options  additional dmd options
 *  @param  {string}        template the template to render, default "{{>api}}"
 *  @returns {Promise<string>} the index, with LF line endings
 */
async function renderIndex( render, plugin, data, options, template = "{{>api}}" ) {
  const output = await render({ ...options, data: structuredClone( data ), template, plugin: [ plugin ]});
  // jsdoc turns a CRLF inside a description into a single CR
  return output.replace( /\r\n?/g, "\n" );
}

/**
 *  Reads an expected output file from the templates directory.
 *
 *  @param  {string} name file name
 *  @returns {string} its content, with LF line endings
 */
function expected( name ) {
  return fs.readFileSync( path.join( TEMPLATEDIR, name ), "utf8" ).replace( /\r\n/g, "\n" );
}

/**
 *  Defines the render cases of the API index for a dmd plugin.
 *
 *  @param  {string}   title  title of the mocha suite
 *  @param  {string}   plugin path of the dmd plugin under test: the entry
 *                            module in the source tree or the installed package
 *  @param  {Function} render render function, default jsdoc2md.render (the
 *                            dmd of jsdoc-to-markdown); the test of the minimum
 *                            dmd version passes the options to that dmd
 */
function describeRender( title, plugin, render = jsdoc2md.render.bind( jsdoc2md )) {

  describe( title, function () {

    // jsdoc runs in a child process per source file
    this.timeout( 30000 );

    let data;

    before( async () => {
      data = await collectData();
    });

    it( "Default layout should match 'api.md.txt'", ( done ) => {
      renderIndex( render, plugin, data, { })
        .then(( output ) => {
          expect( output ).to.be( expected( "api.md.txt" ));
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    it( "Module index format 'dl' should match 'api.dl.md.txt'", ( done ) => {
      renderIndex( render, plugin, data, { "api-module-index-format": "dl" })
        .then(( output ) => {
          expect( output ).to.be( expected( "api.dl.md.txt" ));
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    it( "Module index format 'table' should match 'api.table.md.txt'", ( done ) => {
      renderIndex( render, plugin, data, { "api-module-index-format": "table" })
        .then(( output ) => {
          expect( output ).to.be( expected( "api.table.md.txt" ));
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    it( "Member index format 'list' should match 'api.list.md.txt'", ( done ) => {
      renderIndex( render, plugin, data, { "member-index-format": "list" })
        .then(( output ) => {
          expect( output ).to.be( expected( "api.list.md.txt" ));
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    // api.hbs does not call the partial 'api-member-index'; a user template
    // can, because the partial names are part of the public interface (#87)
    it( "Partial 'api-member-index' per module should match 'api-member-index.md.txt'", ( done ) => {
      renderIndex( render, plugin, data, { }, MEMBERINDEX )
        .then(( output ) => {
          expect( output ).to.be( expected( "api-member-index.md.txt" ));
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    it( "Partial 'api-member-index' with member index format 'list' should match 'api-member-index.list.md.txt'", ( done ) => {
      renderIndex( render, plugin, data, { "member-index-format": "list" }, MEMBERINDEX )
        .then(( output ) => {
          expect( output ).to.be( expected( "api-member-index.list.md.txt" ));
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    // api.hbs reaches the html branch of 'api-link' only through modules,
    // which have no return types; a user template reaches it through the
    // partial 'api-sig-link-html'
    it( "Partial 'api-sig-link-html' per function should match 'api-sig-link-html.md.txt'", ( done ) => {
      renderIndex( render, plugin, data, { }, SIGLINKHTML )
        .then(( output ) => {
          expect( output ).to.be( expected( "api-sig-link-html.md.txt" ));
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    // 'api-link' has no parameter 'caption'; it renders the name of the
    // target, whatever a user template passes (#172)
    it( "Partial 'api-link' should render the name of the target, also if 'caption' is passed", ( done ) => {
      const link = "{{>api-link to=\"module:alpha\" href=\"lib/alpha.md\" caption=\"CAP\"}}";
      const html = "{{>api-link to=\"module:alpha\" href=\"lib/alpha.md\" html=true caption=\"CAP\"}}";
      renderIndex( render, plugin, data, { }, link )
        .then(( output ) => {
          expect( output ).to.be( "[<code>alpha</code>](lib/alpha.md#module_alpha)" );
          return renderIndex( render, plugin, data, { }, html );
        })
        .then(( output ) => {
          expect( output ).to.be( "<code><a href=\"lib/alpha.md#module_alpha\">alpha</a></code>" );
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    // without 'href', 'api-link' takes the page from 'indexLinks' (#191)
    it( "Partial 'api-link' without 'href' should put the page of the target in front of the anchor", ( done ) => {
      const link = "{{>api-link to=\"module:delta--Timer\"}}";
      const html = "{{>api-link to=\"Box#area\" html=true}}";
      renderIndex( render, plugin, data, { }, link )
        .then(( output ) => {
          expect( output ).to.be( "[<code>Timer</code>](lib/delta.md#exp_module_delta--Timer)" );
          return renderIndex( render, plugin, data, { }, html );
        })
        .then(( output ) => {
          expect( output ).to.be( "<code><a href=\"lib/epsilon.md#Box+area\">area</a></code>" );
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    it( "Partial 'api-link' should render types that name no identifier as code", ( done ) => {
      renderIndex( render, plugin, data, { }, "{{>api-link to=\"string\"}} {{>api-link to=\"module:gone\"}}" )
        .then(( output ) => {
          expect( output ).to.be( "<code>string</code> <code>module:gone</code>" );
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    // the examples of the README section "the helper indexLinks" (#191)
    it( "README example: 'indexLinks' should put the page in front of the inline links of a description", ( done ) => {
      renderIndex( render, plugin, data, { }, INDEXLINKS )
        .then(( output ) => {
          // jsdoc keeps the leading space of the continued lines
          expect( output ).to.be( "Uses [Timer](lib/delta.md#exp_module_delta--Timer), its method\n" +
                                  " [start](lib/delta.md#module_delta--Timer+start), the constructor\n" +
                                  " [Counter](lib/alpha.md#new_module_alpha..Counter_new) and the global " +
                                  "[area](lib/epsilon.md#Box+area)." );
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    it( "README example: 'indexLinks' should put the page in front of the url of dmd's link block", ( done ) => {
      renderIndex( render, plugin, data, { }, INDEXURL )
        .then(( output ) => {
          expect( output ).to.be( "[Timer](lib/delta.md#exp_module_delta--Timer)" );
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    it( "README example: 'indexLinks' without {{else}} block should throw", ( done ) => {
      renderIndex( render, plugin, data, { }, INDEXNOELSE )
        .then(() => { done( new Error( "the render did not throw" )); })
        .catch(( error ) => {
          expect( error.message ).to.be( `indexLinks: the {{else}} block must render {{anchorName}}, see ${ README }` );
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    it( "'indexLinks' in a subexpression should throw", ( done ) => {
      renderIndex( render, plugin, data, { }, "{{#module name=\"eta\"}}{{{md (indexLinks description)}}}{{/module}}" )
        .then(() => { done( new Error( "the render did not throw" )); })
        .catch(( error ) => {
          expect( error.message ).to.be( `indexLinks must be used as block helper, see ${ README }` );
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    // the dmd option 'private' reaches the helpers through the template
    // data (root.options); the index then lists private identifiers too
    it( "Default layout with option 'private' should match 'api.private.md.txt'", ( done ) => {
      renderIndex( render, plugin, data, { private: true })
        .then(( output ) => {
          expect( output ).to.be( expected( "api.private.md.txt" ));
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    // without identifiers, the index is its heading only, with a single
    // newline at the end (#174)
    it( "Without identifiers, the index should be its heading only", ( done ) => {
      renderIndex( render, plugin, [ ], { })
        .then(( output ) => {
          expect( output ).to.be( "# API Index\n" );
          done();
        })
        .catch(( error ) => { done( error ); });
    });

    // without modules, the index has no section 'Modules' (#168)
    describe( "Without modules", function () {

      let globals;

      before( async () => {
        globals = await collectData( GLOBALS );
      });

      it( "Default layout should match 'api.globals.md.txt'", ( done ) => {
        renderIndex( render, plugin, globals, { })
          .then(( output ) => {
            expect( output ).to.be( expected( "api.globals.md.txt" ));
            done();
          })
          .catch(( error ) => { done( error ); });
      });

      it( "Module index format 'dl' should match 'api.globals.dl.md.txt'", ( done ) => {
        renderIndex( render, plugin, globals, { "api-module-index-format": "dl" })
          .then(( output ) => {
            expect( output ).to.be( expected( "api.globals.dl.md.txt" ));
            done();
          })
          .catch(( error ) => { done( error ); });
      });

      it( "Module index format 'table' should match 'api.globals.table.md.txt'", ( done ) => {
        renderIndex( render, plugin, globals, { "api-module-index-format": "table" })
          .then(( output ) => {
            expect( output ).to.be( expected( "api.globals.table.md.txt" ));
            done();
          })
          .catch(( error ) => { done( error ); });
      });

      it( "Member index format 'list' should match 'api.globals.list.md.txt'", ( done ) => {
        renderIndex( render, plugin, globals, { "member-index-format": "list" })
          .then(( output ) => {
            expect( output ).to.be( expected( "api.globals.list.md.txt" ));
            done();
          })
          .catch(( error ) => { done( error ); });
      });

    });

  });
}

module.exports = { describeRender };
