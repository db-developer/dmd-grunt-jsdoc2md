/**
 *  © 2024, db-developer.
 *
 *  Initial tests - to be run in advance to any other test.
 *
 */ // use nodes default assertions
const assert = require( "node:assert" );

describe( "00.01.initial.spec.js", () => {
  describe( "Testing for prerequisites.", () => {
    it( "Check for availability of assertion library 'expect.js'", () => {
        assert.doesNotThrow(() => {
            require( "expect.js" );
        }, undefined, "Missing assertion framework 'expect.js'" );
    });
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
  });
});
