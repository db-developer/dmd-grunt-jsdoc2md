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
