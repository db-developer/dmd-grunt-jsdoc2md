/**
 *  src/test/lib/90.04.readme.spec.js: dmd-grunt-jsdoc2md
 *
 *  Compares the code examples in README.md with their tested copies, so that
 *  a change of only one side fails.
 *
 *  Covers:
 *  - every code block of the README has a tested copy or is an exception with
 *    a reason
 *  - the other direction: a changed example, a changed or missing copy, an
 *    unknown block and an outdated exception are reported
 *
 *//*
 *  Issues:
 *  - #268 test: compare the README examples with their tested copies
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const fs         = require( "node:fs"   );
const path       = require( "node:path" );
const expect     = require( "expect.js" );

const ROOT       = path.resolve( __dirname, "../../.." );
const README     = fs.readFileSync( path.join( ROOT, "README.md" ), "utf8" ).replace( /\r\n/g, "\n" );

/** The files that contain the copies of the examples; 00.00 renders the template eta.js. */
const COPYFILES  = [ "src/test/lib/00.00.render.js",
                     "src/test/lib/90.03.readme.usage.spec.js",
                     "src/test/templates/eta.js" ];

/** The blocks without a tested copy; each entry has to match exactly one block. */
const EXCEPTIONS = [
  { language: "bash", code: "npm install grunt-jsdoc2md --save-dev", reason: "installation" }
];

/** Returns the fenced code blocks of a Markdown text, each with its language, its code and its line. */
function getBlocks( markdown ) {
  return [ ...markdown.matchAll( /^[ \t]*(`{3,}|~{3,})[ \t]*([^\s`]*)[^\n`]*\n([\s\S]*?)^[ \t]*\1[`~]*[ \t]*$/gm )]
         .map(( match ) => ({ language: match[ 2 ], code: match[ 3 ],
                              line:     markdown.slice( 0, match.index ).split( "\n" ).length }));
}

/**
 *  Returns code without line comments and white space, to compare it with other
 *  code; strings stay as they are, and so does a doc comment, which is an example.
 */
function normalize( code ) {
  return code.replace( /("(?:[^"\\\n]|\\.)*"|`[^`\n]*`)|\/\/.*|\s+/g, ( match, string ) => string ?? "" );
}

/** Returns the forms of a file that are searched for copies: as it stands there, and normalized. */
function getCopies( code ) {
  return [ code.replace( /\r\n/g, "\n" ), normalize( code )];
}

/**
 *  Returns what the copies have to contain for a block: the normalized code of
 *  JavaScript, otherwise a whole template literal with exactly the text of the
 *  block, as white space and line breaks matter in templates, output and trees.
 */
function getExpected({ language, code }) {
  return language === "js" ? normalize( code ) : `\`${ code.trim() }\``;
}

/** Tells whether a block has a copy; a block without any code never has one. */
function hasCopy( block, copies ) {
  return normalize( block.code ) !== "" && copies.some(( copy ) => copy.includes( getExpected( block )));
}

/** Tells whether an exception stands for a block. */
function isException( exception, block ) {
  return exception.language === block.language && exception.code === block.code.trim();
}

/** Returns a message for every block without a copy, and for every exception that does not match exactly one block. */
function findProblems( markdown, copies, exceptions ) {
  const blocks = getBlocks( markdown );
  return [
    ...blocks.filter(( block ) => ! exceptions.some(( exception ) => isException( exception, block )))
             .filter(( block ) => ! hasCopy( block, copies ))
             .map(( block ) => `README.md:${ block.line } (${ block.language }) differs from its tested copy` ),
    ...exceptions.filter(( exception ) => blocks.filter(( block ) => isException( exception, block )).length !== 1 )
                 .map(( exception ) => `the exception '${ exception.code }' does not match exactly one block` )
  ];
}

/** Returns code with a change at its first bracket, slash or space. */
function change( code ) {
  return code.replace( /[[({/ ]/, "$&changed" );
}

describe( "90.04.readme.spec.js", () => {
  const copies   = COPYFILES.flatMap(( file ) => getCopies( fs.readFileSync( path.join( ROOT, file ), "utf8" )));
  const examples = getBlocks( README ).filter(( block ) =>
    ! EXCEPTIONS.some(( exception ) => isException( exception, block )));

  describe( "Testing the code blocks of the README (#268)", () => {
    it( "should find examples, and every line with a fence belongs to a block", () => {
        expect( examples ).not.to.be.empty();
        expect( README.match( /^.*(```|~~~).*$/gm )).to.have.length( 2 * getBlocks( README ).length );
    });
    it( "should find a tested copy or an exception for every block", () => {
        expect( findProblems( README, copies, EXCEPTIONS )).to.eql([ ]);
    });
  });

  describe( "Testing that a change of only one side is reported (#268)", () => {
    examples.forEach(( example ) => {
      const { code, language, line } = example;
      const message = `README.md:${ line } (${ language }) differs from its tested copy`;

      it( `should report the example in line ${ line }, if it is changed`, () => {
          const changed = README.replace( code, () => change( code ));
          expect( changed ).not.to.be( README );
          expect( findProblems( changed, copies, EXCEPTIONS )).to.eql([ message ]);
      });
      it( `should report the example in line ${ line }, if its copy is changed`, () => {
          const expected = getExpected( example );
          const changed  = copies.map(( copy ) => copy.replaceAll( expected, () => change( expected )));
          expect( findProblems( README, changed, EXCEPTIONS )).to.contain( message );
      });
    });
    it( "should report every example, if the copies are missing", () => {
        expect( findProblems( README, [ ], EXCEPTIONS )).to.have.length( examples.length );
    });
  });

  describe( "Testing unknown blocks and exceptions (#268)", () => {
    const exception = { language: "bash", code: "run", reason: "test" };
    const block     = "``` bash\nrun\n```\n";
    const outdated  = "the exception 'run' does not match exactly one block";

    [
      [ "without a language",                   "text\n\n```\nunknown\n```\n",                    "README.md:3 ()"           ],
      [ "with a space before the language",     "``` javascript\nunknown\n```\n",                 "README.md:1 (javascript)" ],
      [ "in a list, with CRLF as line endings", "- item\r\n\r\n  ```js\r\n  unknown\r\n  ```\r\n", "README.md:3 (js)"         ],
      [ "with tildes as fence",                 "~~~js\nunknown\n~~~\n",                          "README.md:1 (js)"         ],
      [ "with nothing but a line comment",      "```js\n// unknown\n```\n",                       "README.md:1 (js)"         ]
    ].forEach(([ title, markdown, place ]) => {
      it( `should report an unknown block ${ title }`, () => {
          expect( findProblems( markdown, copies, [ ])).to.eql([ `${ place } differs from its tested copy` ]);
      });
    });
    it( "should accept an exception that matches exactly one block", () => {
        expect( findProblems( block, [ ], [ exception ])).to.eql([ ]);
    });
    it( "should report an exception without a block, or with several blocks", () => {
        expect( findProblems( "",                     [ ], [ exception ])).to.eql([ outdated ]);
        expect( findProblems( `${ block }${ block }`, [ ], [ exception ])).to.eql([ outdated ]);
    });
    it( "should report a command that is changed, and its exception", () => {
        expect( findProblems( block.replace( "run", "run --all" ), [ ], [ exception ]))
          .to.eql([ "README.md:1 (bash) differs from its tested copy", outdated ]);
    });
  });

  describe( "Testing what the comparison ignores (#268)", () => {
    const find = ( language, code, copy ) => findProblems( `\`\`\`${ language }\n${ code }\n\`\`\`\n`, getCopies( copy ), [ ]);

    it( "should ignore line comments, white space and line endings of JavaScript", () => {
        expect( find( "js", "a = {\n  b: \"c\"   // why \"c\"\n};", "a = { b: \"c\" };\r\n" )).to.eql([ ]);
    });
    it( "should ignore the line endings of a copy that is no JavaScript", () => {
        expect( find( "text", "a\n  b", "const A = `a\r\n  b`;\r\n" )).to.eql([ ]);
    });
    [
      [ "white space in a string",       "js",       "a( \"b c\" )",      "a( \"bc\" )"           ],
      [ "a glob",                        "js",       "a( \"src/**/*.js\" )", "a( \"src/**/*.ts\" )" ],
      [ "a value in front of a comment", "js",       "a = 1; // one",     "a = 2; // one"         ],
      [ "a doc comment",                 "js",       "/** a */",          "/** b */"              ],
      [ "the indentation of a tree",     "text",     "+ a\n  + b",        "`+ a\n+ b`"            ],
      [ "a line break of an output",     "markdown", "a\nb",              "`a b`"                 ],
      [ "the missing end of an output",  "markdown", "a",                 "`a b`"                 ]
    ].forEach(([ title, language, code, copy ]) => {
      it( `should not ignore ${ title }`, () => {
          expect( find( language, code, copy )).to.eql([ `README.md:1 (${ language }) differs from its tested copy` ]);
      });
    });
  });
});
