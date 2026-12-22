/**
 *  src/test/lib/01.00.helpers.spec.js: dmd-grunt-jsdoc2md
 *
 *  Tests of the Handlebars helpers in src/helpers/helpers.js.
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
const expect  = require( "expect.js" );
const helpers = require( "../../helpers/helpers" );

describe( "01.00.helpers.spec.js - Testing module 'helpers/helpers.js'", () => {

  describe( "Testing exports of module 'helpers/helpers'", () => {
    it( "Function 'equals' should exist", () => {
        expect( helpers.equals ).not.to.be( undefined );
        expect( helpers.equals ).to.be.a( "function" );
    });

    it( "Function 'sort' should exist", () => {
        expect( helpers.sort ).not.to.be( undefined );
        expect( helpers.sort ).to.be.a( "function" );
    });

    it( "Function 'typeHref' should exist", () => {
        expect( helpers.typeHref ).to.be.a( "function" );
    });

    it( "Function 'linkPages' should exist", () => {
        expect( helpers.linkPages ).to.be.a( "function" );
    });

    it( "Function 'select' should exist", () => {
        expect( helpers.select ).to.be.a( "function" );
    });

    it( "Function 'indexLinks' should exist", () => {
        expect( helpers.indexLinks ).to.be.a( "function" );
    });
  });

  describe( "Testing function 'indexLinks' of module 'helpers/helpers' (#191)", () => {

    const README = "https://github.com/db-developer/dmd-grunt-jsdoc2md#the-helper-indexlinks";

    // template data as grunt-jsdoc2md passes it: meta.href per element
    // with meta; the constructor element of a class has no meta
    const ELEMENTS = [
      { id: "module:alpha",               kind: "module",      meta: { href: "lib/alpha.md" }},
      { id: "module:alpha~greet",         kind: "function",    meta: { href: "lib/alpha.md" }},
      { id: "module:alpha~Counter()",     kind: "constructor", memberof: "module:alpha~Counter" },
      { id: "module:alpha~Counter",       kind: "class",       meta: { href: "lib/alpha.md" }},
      { id: "module:beta",                kind: "module",      meta: { href: "lib/beta.md"  }},
      { id: "module:beta~Sub#value",      kind: "member",      meta: { href: "lib/beta.md"  }, inherited: true,
        inherits: "module:alpha~Counter#value" },
      { id: "module:beta~orphan()",       kind: "constructor", memberof: "module:beta~gone" },
      { kind: "member",                                        meta: { href: "lib/beta.md"  }},
      { id: "module:delta--Timer",        kind: "class",       meta: { href: "lib/delta.md" }, isExported: true }
    ];

    // stands in for the {{else}} block {{anchorName}}: the anchors dmd
    // gives these identifiers, as a table, not as a copy of dmd's rules
    const ANCHORS = {
      "module:alpha":           "module_alpha",
      "module:alpha~greet":     "module_alpha..greet",
      "module:alpha~Counter()": "new_module_alpha..Counter_new",
      "module:alpha~Counter":   "module_alpha..Counter",
      "module:beta":            "module_beta",
      "module:beta~Sub#value":  "module_alpha..Counter+value",
      "module:beta~orphan()":   "new_module_beta..orphan_new",
      "module:delta--Timer":    "exp_module_delta--Timer"
    };

    // Handlebars options of a block helper: fn renders the main block with
    // the linked text, inverse the {{else}} block with an identifier
    function optionsFor( elements, inverse ) {
      const calls = [ ];
      return {
        calls,
        data:    { root: elements === undefined ? [ ...ELEMENTS ] : elements },
        fn:      ( value ) => value,
        inverse: inverse || (( element, frame ) => {
          calls.push({ element, frame });
          return ANCHORS[ element.id ];
        })
      };
    }

    it( "Should put the page in front of the anchor link of a module member", () => {
        expect( helpers.indexLinks( "See [greet](#module_alpha..greet).", optionsFor()))
          .to.be( "See [greet](lib/alpha.md#module_alpha..greet)." );
    });

    it( "Should put the page in front of every anchor link of the text", () => {
        expect( helpers.indexLinks( "[greet](#module_alpha..greet) and [beta](#module_beta)", optionsFor()))
          .to.be( "[greet](lib/alpha.md#module_alpha..greet) and [beta](lib/beta.md#module_beta)" );
    });

    it( "Should put the page in front of a bare url, as dmd's link block gives it", () => {
        expect( helpers.indexLinks( "#module_alpha..Counter", optionsFor())).to.be( "lib/alpha.md#module_alpha..Counter" );
        expect( helpers.indexLinks( "#exp_module_delta--Timer", optionsFor())).to.be( "lib/delta.md#exp_module_delta--Timer" );
    });

    it( "Should take the page of the parent for the anchor of a constructor", () => {
        expect( helpers.indexLinks( "[new Counter()](#new_module_alpha..Counter_new)", optionsFor()))
          .to.be( "[new Counter()](lib/alpha.md#new_module_alpha..Counter_new)" );
        expect( helpers.indexLinks( "#new_module_alpha..Counter_new", optionsFor()))
          .to.be( "lib/alpha.md#new_module_alpha..Counter_new" );
    });

    it( "Should leave external links, unresolved links and unknown anchors unchanged", () => {
        const text = "[jsdoc](https://jsdoc.app) [gone](module:gamma~Gone) [unknown](#module_gamma..Gone) [x]( #module_beta )";
        expect( helpers.indexLinks( text, optionsFor())).to.be( text );
        for ( const url of [ "#module_gamma..Gone", "https://jsdoc.app", "module:alpha", "#", "# module_alpha" ]) {
              expect( helpers.indexLinks( url, optionsFor())).to.be( url );
        }
    });

    it( "Should leave an anchor unchanged if neither the identifier nor its parent has meta", () => {
        expect( helpers.indexLinks( "[orphan](#new_module_beta..orphan_new)", optionsFor()))
          .to.be( "[orphan](#new_module_beta..orphan_new)" );
        expect( helpers.indexLinks( "#new_module_beta..orphan_new", optionsFor())).to.be( "#new_module_beta..orphan_new" );
    });

    it( "Should not render the anchor of inherited identifiers and identifiers without id", () => {
        const options = optionsFor();
        // the anchor of an inherited identifier is the one of its original
        expect( helpers.indexLinks( "[v](#module_alpha..Counter+value)", options )).to.be( "[v](#module_alpha..Counter+value)" );
        const rendered = options.calls.map(( call ) => call.element.id );
        expect( rendered ).not.to.contain( "module:beta~Sub#value" );
        expect( rendered ).not.to.contain( undefined );
    });

    it( "Should render the {{else}} block with the identifier and the Handlebars data", () => {
        const options = optionsFor();
        helpers.indexLinks( "#module_beta", options );
        expect( options.calls.length ).to.be.greaterThan( 0 );
        for ( const call of options.calls ) {
              expect( call.frame ).to.eql({ data: options.data });
              expect( call.frame.data ).to.be( options.data );
        }
    });

    it( "Should trim the rendered anchor", () => {
        const options = optionsFor( undefined, ( element ) => `\n ${ ANCHORS[ element.id ] } \n` );
        expect( helpers.indexLinks( "#module_beta", options )).to.be( "lib/beta.md#module_beta" );
    });

    it( "Should render the main block with the linked text and return its result", () => {
        const options = optionsFor();
        options.fn    = ( value ) => `<p>${ value }</p>`;
        expect( helpers.indexLinks( "[beta](#module_beta)", options )).to.be( "<p>[beta](lib/beta.md#module_beta)</p>" );
    });

    it( "Should pass the text unchanged to the main block if it is null, undefined or not a string", () => {
        for ( const text of [ null, undefined, 42 ]) {
              expect( helpers.indexLinks( text, optionsFor())).to.be( text );
        }
    });

    it( "Should pass the text unchanged to the main block if the template data are missing or empty", () => {
        for ( const root of [ null, undefined, { }, [ ]]) {
              const options = optionsFor();
              options.data  = { root };
              expect( helpers.indexLinks( "[beta](#module_beta)", options )).to.be( "[beta](#module_beta)" );
              expect( options.calls ).to.eql([ ]);
        }
    });

    it( "Should throw a TypeError if options or options.data is null or undefined", () => {
        for ( const options of [ null, undefined, { data: null }, { data: undefined }]) {
              expect(() => helpers.indexLinks( "[beta](#module_beta)", options )).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( "indexLinks: options.data is missing" );
              });
        }
    });

    it( "Should throw a TypeError if it is not used as block helper", () => {
        // in a subexpression, Handlebars passes neither fn nor inverse
        for ( const block of [{ fn: undefined }, { inverse: undefined }, { fn: null, inverse: null }]) {
              const options = Object.assign( optionsFor(), block );
              expect(() => helpers.indexLinks( "[beta](#module_beta)", options )).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( `indexLinks must be used as block helper, see ${ README }` );
              });
        }
    });

    it( "Should throw a TypeError if the {{else}} block renders no anchor", () => {
        // without {{else}}, Handlebars passes a block that renders ""
        for ( const inverse of [() => "", () => "  \n", () => undefined ]) {
              expect(() => helpers.indexLinks( "[beta](#module_beta)", optionsFor( undefined, inverse ))).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( `indexLinks: the {{else}} block must render {{anchorName}}, see ${ README }` );
              });
        }
    });

    it( "Should throw a TypeError if the {{else}} block renders no anchor, also for a text without links", () => {
        expect(() => helpers.indexLinks( "no links", optionsFor( undefined, () => "" ))).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
  });

  describe( "Testing function 'select' of module 'helpers/helpers' (#168)", () => {

    // the template data is the root; the context is a list of identifiers,
    // e.g. the template data sorted by the helper 'sort'
    function optionsFor( hash, dmdOptions ) {
      const root = [ ];
      if ( dmdOptions ) { root.options = dmdOptions; }
      return { hash, data: { root }};
    }
    const ELEMENTS = [
      { id: "module:alpha",       kind: "module"                                         },
      { id: "Box",                kind: "class",    scope: "global"                      },
      { id: "makeBox",            kind: "function", scope: "global"                      },
      { id: "module:alpha~greet", kind: "function", scope: "inner"                       },
      { id: "module:zeta",        kind: "module",   ignore: true                         },
      { id: "privateBox",         kind: "function", scope: "global", access: "private"   },
      { id: "external:Plain",     kind: "external", scope: "global"                      },
      { id: "external:Told",      kind: "external", scope: "global", description: "Told" }
    ];
    const ids = ( elements ) => elements.map(( element ) => element.id );

    it( "Should return the identifiers that match every property of the hash", () => {
        expect( ids( helpers.select( ELEMENTS, optionsFor({ kind: "function", scope: "global" }))))
          .to.eql([ "makeBox" ]);
        expect( ids( helpers.select( ELEMENTS, optionsFor({ kind: "module" })))).to.eql([ "module:alpha" ]);
    });

    it( "Should return all visible identifiers, in the order of the context, for an empty hash", () => {
        expect( ids( helpers.select( ELEMENTS, optionsFor({ }))))
          .to.eql([ "module:alpha", "Box", "makeBox", "module:alpha~greet", "external:Told" ]);
    });

    it( "Should skip ignored identifiers, and private ones unless option 'private' is set", () => {
        expect( ids( helpers.select( ELEMENTS, optionsFor({ scope: "global", kind: "function" }, { private: true }))))
          .to.eql([ "makeBox", "privateBox" ]);
        expect( ids( helpers.select( ELEMENTS, optionsFor({ ignore: true })))).to.eql([ ]);
    });

    it( "Should skip externals without description, as dmd's 'globals' does", () => {
        expect( ids( helpers.select( ELEMENTS, optionsFor({ kind: "external" })))).to.eql([ "external:Told" ]);
    });

    it( "Should return a new array and leave the context unchanged", () => {
        const context = [ ...ELEMENTS ];
        const result  = helpers.select( context, optionsFor({ }));
        expect( result ).not.to.be( context );
        expect( context ).to.eql( ELEMENTS );
    });

    it( "Should skip private identifiers if the template data are missing", () => {
        [ null, undefined, { }].forEach(( root ) => {
              const result = helpers.select( ELEMENTS, { hash: { kind: "function" }, data: { root }});
              expect( ids( result )).to.eql([ "makeBox", "module:alpha~greet" ]);
        });
    });

    it( "Should throw a TypeError if the context is null, undefined or not an array", () => {
        [[ null, "null" ], [ undefined, "undefined" ], [ { }, "object" ], [ "Box", "string" ]].forEach(([ context, type ]) => {
              expect(() => helpers.select( context, optionsFor({ }))).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( `select: context must be an array, got ${ type }` );
              });
        });
    });

    it( "Should throw a TypeError if options or options.data is null or undefined", () => {
        [ null, undefined, { hash: { }}, { hash: { }, data: null }].forEach(( options ) => {
              expect(() => helpers.select( ELEMENTS, options )).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( "select: options.data is missing" );
              });
        });
    });

    it( "Should throw a TypeError if options.hash is null or undefined", () => {
        [ null, undefined ].forEach(( hash ) => {
              expect(() => helpers.select( ELEMENTS, { hash, data: { root: [ ] }})).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( "select: options.hash is missing" );
              });
        });
    });
  });

  describe( "Testing function 'linkPages' of module 'helpers/helpers' (#166)", () => {

    // template data as grunt-jsdoc2md passes it: meta.href per element
    // with meta; the constructor element of a class has no meta
    function optionsFor( elements, dmdOptions ) {
      const root = [ ...elements ];
      if ( dmdOptions ) { root.options = dmdOptions; }
      return { data: { root }};
    }
    const ELEMENTS = [
      { id: "module:alpha",               kind: "module",      meta: { href: "lib/alpha.md" }},
      { id: "module:alpha~greet",         kind: "function",    meta: { href: "lib/alpha.md" }},
      { id: "module:alpha~Counter",       kind: "class",       meta: { href: "lib/alpha.md" }},
      { id: "module:alpha~Counter()",     kind: "constructor", memberof: "module:alpha~Counter" },
      { id: "module:alpha~Counter#value", kind: "member",      meta: { href: "lib/alpha.md" }},
      { id: "module:beta",                kind: "module",      meta: { href: "lib/beta.md"  }},
      { id: "module:beta~hidden",         kind: "function",    meta: { href: "lib/beta.md"  }, ignore: true },
      { id: "module:beta~secret",         kind: "function",    meta: { href: "lib/beta.md"  }, access: "private" },
      { id: "module:beta~Sub#value",      kind: "member",      meta: { href: "lib/beta.md"  }, inherited: true,
        inherits: "module:alpha~Counter#value" },
      { id: "module:beta~orphan()",       kind: "constructor", memberof: "module:beta~gone" },
      { kind: "member",                                        meta: { href: "lib/beta.md"  }},
      { id: "module:delta--Timer",        kind: "class",       meta: { href: "lib/delta.md" }, isExported: true }
    ];

    it( "Should put the page in front of the anchor of a module member", () => {
        expect( helpers.linkPages( "See [greet](#module_alpha..greet).", optionsFor( ELEMENTS )))
          .to.be( "See [greet](lib/alpha.md#module_alpha..greet)." );
    });

    it( "Should put the page in front of every anchor link of the text", () => {
        expect( helpers.linkPages( "[greet](#module_alpha..greet) and [beta](#module_beta)", optionsFor( ELEMENTS )))
          .to.be( "[greet](lib/alpha.md#module_alpha..greet) and [beta](lib/beta.md#module_beta)" );
    });

    it( "Should take the page of the parent for the anchor of a constructor", () => {
        expect( helpers.linkPages( "[new Counter()](#new_module_alpha..Counter_new)", optionsFor( ELEMENTS )))
          .to.be( "[new Counter()](lib/alpha.md#new_module_alpha..Counter_new)" );
    });

    it( "Should find the anchors of instance members and exported identifiers", () => {
        expect( helpers.linkPages( "[value](#module_alpha..Counter+value) [Timer](#exp_module_delta--Timer)", optionsFor( ELEMENTS )))
          .to.be( "[value](lib/alpha.md#module_alpha..Counter+value) [Timer](lib/delta.md#exp_module_delta--Timer)" );
    });

    it( "Should leave external links, unresolved links and unknown anchors unchanged", () => {
        const text = "[jsdoc](https://jsdoc.app) [gone](module:gamma~Gone) [unknown](#module_gamma..Gone) [x]( #module_beta )";
        expect( helpers.linkPages( text, optionsFor( ELEMENTS ))).to.be( text );
    });

    it( "Should leave an anchor unchanged if neither the identifier nor its parent has meta", () => {
        const text = "[orphan](#new_module_beta..orphan_new)";
        expect( helpers.linkPages( text, optionsFor( ELEMENTS ))).to.be( text );
    });

    it( "Should skip ignored identifiers, and private ones unless option 'private' is set", () => {
        expect( helpers.linkPages( "[h](#module_beta..hidden)", optionsFor( ELEMENTS ))).to.be( "[h](#module_beta..hidden)" );
        expect( helpers.linkPages( "[s](#module_beta..secret)", optionsFor( ELEMENTS ))).to.be( "[s](#module_beta..secret)" );
        expect( helpers.linkPages( "[s](#module_beta..secret)", optionsFor( ELEMENTS, { private: true })))
          .to.be( "[s](lib/beta.md#module_beta..secret)" );
    });

    it( "Should skip inherited identifiers, whose anchor is the one of the original", () => {
        expect( helpers.linkPages( "[v](#module_beta..Sub+value)", optionsFor( ELEMENTS ))).to.be( "[v](#module_beta..Sub+value)" );
    });

    it( "Should return the text unchanged if it is null, undefined or not a string", () => {
        for ( const text of [ null, undefined, 42 ]) {
              expect( helpers.linkPages( text, optionsFor( ELEMENTS ))).to.be( text );
        }
    });

    it( "Should throw a TypeError if options or options.data is null or undefined", () => {
        for ( const options of [ null, undefined, { data: null }, { data: undefined }]) {
              expect(() => helpers.linkPages( "[beta](#module_beta)", options )).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( "linkPages: options.data is missing" );
              });
        }
    });

    it( "Should return the text unchanged if the template data are missing", () => {
        for ( const root of [ null, undefined ]) {
              expect( helpers.linkPages( "[beta](#module_beta)", { data: { root }})).to.be( "[beta](#module_beta)" );
        }
    });
  });

  describe( "Testing function 'typeHref' of module 'helpers/helpers' (#92)", () => {

    // template data as grunt-jsdoc2md passes it: meta.href per element
    // with meta; the constructor element of a class has no meta
    function optionsFor( elements, dmdOptions ) {
      const root = [ ...elements ];
      if ( dmdOptions ) { root.options = dmdOptions; }
      return { data: { root }};
    }
    const ELEMENTS = [
      { id: "module:alpha~Counter",   longname: "module:alpha~Counter", kind: "class",       meta: { href: "lib/alpha.md" }},
      { id: "module:alpha~Counter()", longname: "module:alpha~Counter", kind: "constructor", memberof: "module:alpha~Counter" },
      { id: "module:beta~add",        longname: "module:beta~add",      kind: "function",    meta: { href: "lib/beta.md"  }},
      { id: "module:beta~hidden",     longname: "module:beta~hidden",   kind: "function",    meta: { href: "lib/beta.md"  }, ignore: true },
      { id: "module:beta~secret",     longname: "module:beta~secret",   kind: "function",    meta: { href: "lib/beta.md"  }, access: "private" },
      { id: "module:beta~orphan()",   longname: "module:beta~orphan",   kind: "constructor", memberof: "module:beta~gone" }
    ];

    it( "Should return the meta.href of the identifier a type names", () => {
        expect( helpers.typeHref( "module:beta~add", optionsFor( ELEMENTS ))).to.be( "lib/beta.md" );
    });

    it( "Should look up the id before the longname, as dmd's link does", () => {
        // id "module:alpha~Counter" is the class, the constructor only shares its longname
        expect( helpers.typeHref( "module:alpha~Counter", optionsFor( ELEMENTS ))).to.be( "lib/alpha.md" );
    });

    it( "Should find an identifier by its longname", () => {
        const elements = [{ id: "module:x~K()", longname: "module:x~K", kind: "constructor", meta: { href: "lib/x.md" }}];
        expect( helpers.typeHref( "module:x~K", optionsFor( elements ))).to.be( "lib/x.md" );
    });

    it( "Should take the meta.href of the parent if the identifier has no meta", () => {
        expect( helpers.typeHref( "module:alpha~Counter()", optionsFor( ELEMENTS ))).to.be( "lib/alpha.md" );
    });

    it( "Should look up the type in the angle brackets of a type expression", () => {
        expect( helpers.typeHref( "Array.<module:alpha~Counter>", optionsFor( ELEMENTS ))).to.be( "lib/alpha.md" );
    });

    it( "Should return an empty string for an unknown or built-in type", () => {
        for ( const type of [ "module:gamma~Gone", "number", "Array.<string>" ]) {
              expect( helpers.typeHref( type, optionsFor( ELEMENTS ))).to.be( "" );
        }
    });

    it( "Should return an empty string if neither the identifier nor its parent has meta", () => {
        expect( helpers.typeHref( "module:beta~orphan()", optionsFor( ELEMENTS ))).to.be( "" );
    });

    it( "Should skip ignored identifiers, and private ones unless option 'private' is set", () => {
        expect( helpers.typeHref( "module:beta~hidden", optionsFor( ELEMENTS ))).to.be( "" );
        expect( helpers.typeHref( "module:beta~secret", optionsFor( ELEMENTS ))).to.be( "" );
        expect( helpers.typeHref( "module:beta~secret", optionsFor( ELEMENTS, { private: true }))).to.be( "lib/beta.md" );
    });

    it( "Should return an empty string if the type is null, undefined or not a string", () => {
        for ( const type of [ null, undefined, 42 ]) {
              expect( helpers.typeHref( type, optionsFor( ELEMENTS ))).to.be( "" );
        }
    });

    it( "Should throw a TypeError if options or options.data is null or undefined", () => {
        for ( const options of [ null, undefined, { data: null }, { data: undefined }]) {
              expect(() => helpers.typeHref( "module:beta~add", options )).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( "typeHref: options.data is missing" );
              });
        }
    });

    it( "Should return an empty string if the template data are missing", () => {
        for ( const root of [ null, undefined ]) {
              expect( helpers.typeHref( "module:beta~add", { data: { root }})).to.be( "" );
        }
    });
  });

  describe( "Testing function 'equals' of module 'helpers/helpers'", () => {

    it( "Should return true for strictly equal values", () => {
        const result = helpers.equals( 1, 1 );
        expect( result ).to.be( true );
    });

    it( "Should return false for non-equal values", () => {
        const result = helpers.equals( 1, 2 );
        expect( result ).to.be( false );
    });

    it( "Should use strict equality (===)", () => {
        const result = helpers.equals( 1, "1" );
        expect( result ).to.be( false );
    });

    it( "Should return true for same object reference", () => {
        const obj = {};
        const result = helpers.equals( obj, obj );
        expect( result ).to.be( true );
    });

    it( "Should return false for different object instances", () => {
        const result = helpers.equals( {}, {} );
        expect( result ).to.be( false );
    });

    it( "Should return true for null and null, and for undefined and undefined", () => {
        expect( helpers.equals( null, null )).to.be( true );
        expect( helpers.equals( undefined, undefined )).to.be( true );
    });

    it( "Should return false for null and undefined", () => {
        expect( helpers.equals( null, undefined )).to.be( false );
        expect( helpers.equals( undefined, null )).to.be( false );
    });
  });

  describe( "Testing function 'sort' of module 'helpers/helpers'", () => {

    it( "Should return context unchanged if no sort property is given", () => {
        const context = [ 3, 1, 2 ];
        const options = {
          hash: {},
          fn: ( value ) => value
        };

        const result = helpers.sort( context, options );
        expect( result ).to.be( context );
    });

    it( "Should sort array by given property", () => {
        const context = [
          { name: "c" },
          { name: "a" },
          { name: "b" }
        ];

        const options = {
          hash: { by: "name" },
          fn: ( value ) => value
        };

        const result = helpers.sort( context, options );
        expect( result.map( v => v.name ) ).to.eql( [ "a", "b", "c" ] );
    });

    it( "Should keep the order of elements with equal values", () => {
        const context = [
          { name: "b", index: 0 },
          { name: "a", index: 1 },
          { name: "b", index: 2 },
          { name: "a", index: 3 }
        ];

        const result = helpers.sort( context, { hash: { by: "name" }, fn: ( value ) => value });
        expect( result.map( v => v.index )).to.eql([ 1, 3, 0, 2 ]);
    });

    it( "Should not mutate the original context array", () => {
        const context = [
          { id: 2 },
          { id: 1 }
        ];

        const options = {
          hash: { by: "id" },
          fn: ( value ) => value
        };

        helpers.sort( context, options );
        expect( context.map( v => v.id ) ).to.eql( [ 2, 1 ] );
    });

    it( "Should handle missing properties gracefully", () => {
        const context = [
          { id: 1 },
          {}
        ];

        const options = {
          hash: { by: "id" },
          fn: ( value ) => value
        };

        const result = helpers.sort( context, options );
        expect( result.length ).to.be( 2 );
        expect( result[ 0 ]).to.be( context[ 0 ]);
        expect( result[ 1 ]).to.be( context[ 1 ]);
    });

    it( "Should sort elements whose property is null or undefined without throwing", () => {
        const context = [
          { id: 2 },
          { id: null },
          { id: undefined },
          { id: 1 }
        ];

        const options = {
          hash: { by: "id" },
          fn: ( value ) => value
        };

        const result = helpers.sort( context, options );
        expect( result.length ).to.be( 4 );
        expect( result.map( v => v.id )).to.eql([ 1, 2, null, undefined ]);
    });

    describe( "Elements whose property is null or undefined (#170)", () => {

      const by = ( context ) => helpers.sort( context, { hash: { by: "id" }, fn: ( value ) => value });
      const of = ( ids )     => ids.map(( id, index ) => ({ id, index }));

      it( "Should put them at the end, wherever they are", () => {
          for ( const missing of [ null, undefined ]) {
                for ( const ids of [[ missing, "b", "a" ], [ "b", missing, "a" ], [ "b", "a", missing ],
                                    [ "d", "c", missing, "b", "a" ]]) {
                      const sorted = ids.filter(( id ) => id !== missing ).sort();
                      expect( by( of( ids )).map( v => v.id )).to.eql([ ...sorted, missing ]);
                }
          }
      });

      it( "Should keep their original order, null and undefined alike", () => {
          const result = by( of([ undefined, "c", null, "a", undefined, "b", null ]));
          expect( result.map( v => v.id    )).to.eql([ "a", "b", "c", undefined, null, undefined, null ]);
          expect( result.map( v => v.index )).to.eql([ 3, 5, 1, 0, 2, 4, 6 ]);
      });

      it( "Should keep the order of the context if no element has a value", () => {
          const result = by( of([ null, undefined, null ]));
          expect( result.map( v => v.index )).to.eql([ 0, 1, 2 ]);
      });

      it( "Should put elements without the property at the end", () => {
          const result = by([ { }, { id: "b" }, { id: "a" } ]);
          expect( result.map( v => v.id )).to.eql([ "a", "b", undefined ]);
      });

    });

    it( "Should pass the context through if 'by' is null or undefined", () => {
        const context = [ 3, 1, 2 ];
        for ( const by of [ null, undefined ]) {
              const result = helpers.sort( context, { hash: { by }, fn: ( value ) => value });
              expect( result ).to.be( context );
        }
    });

    it( "Should throw an error with context if a comparison fails", () => {
        const throwingObject = {};
        const cause          = new Error( "boom" );
        Object.defineProperty( throwingObject, "boom", {
          get() {
            throw cause;
          }
        });

        const context = [
          throwingObject,
          { boom: 1 }
        ];

        const options = {
          hash: { by: "boom" },
          fn: ( value ) => value
        };

        expect(() => helpers.sort( context, options )).to.throwException(( error ) => {
          expect( error ).to.be.an( Error );
          expect( error.message ).to.contain( "sort: cannot compare property \"boom\"" );
          expect( error.cause ).to.be( cause );
        });
    });

    it( "Should throw a TypeError if the context is null, undefined or not an array", () => {
        const options = { hash: { by: "id" }, fn: ( value ) => value };
        for ( const [ context, type ] of [[ null, "null" ], [ undefined, "undefined" ], [{ }, "object" ], [ "abc", "string" ]]) {
              expect(() => helpers.sort( context, options )).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( `sort: context must be an array, got ${ type }` );
              });
        }
    });

    it( "Should throw a TypeError if options or options.fn is null or undefined", () => {
        for ( const options of [ null, undefined, { hash: { }}, { hash: { }, fn: null }]) {
              expect(() => helpers.sort([ ], options )).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( "sort must be used as block helper: options.fn is missing" );
              });
        }
    });

    it( "Should throw a TypeError if options.hash is null or undefined", () => {
        for ( const hash of [ null, undefined ]) {
              expect(() => helpers.sort([ ], { hash, fn: ( value ) => value })).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( "sort: options.hash is missing" );
              });
        }
    });
  });
});
