/**
 *  src/test/lib/90.03.readme.usage.spec.js: dmd-grunt-jsdoc2md
 *
 *  Runs the example of the README section "usage": the configuration of
 *  grunt-jsdoc2md with its source tree and its output tree.
 *
 *  grunt-jsdoc2md depends on this package and is no dependency of it. So this
 *  file tests what is possible without it: Grunt expands the glob of the
 *  configuration, and jsdoc-to-markdown renders the index with this package,
 *  with the paths of the configuration. It does not test that grunt-jsdoc2md
 *  accepts the options, or that it writes the files.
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

const path       = require( "node:path"         );
const expect     = require( "expect.js"         );
const grunt      = require( "grunt"             );
const jsdoc2md   = require( "jsdoc-to-markdown" );

/** The dmd plugin under test: the entry module in the source tree. */
const PLUGIN     = path.resolve( __dirname, "../../lib" );

/** The folder in which the test creates the source tree. */
const WORKDIR    = path.resolve( __dirname, "../tmp/90.03" );

/** README example: the source tree. 90.04.readme.spec.js compares it with the README. */
const SOURCETREE = `--+ src
  + file1.js
  + file2.js
  + subdir1
  |  + subdir1file1.js
  |
  + subdir2
     + subdir2file1.js`;

/** README example: the configuration. 90.04.readme.spec.js compares it with the README. */
const CONFIG     = {
  jsdoc2md: {
    target0: {
      src:  "src/**/*.js",
      dest: "docs/apidir/",
      options: {
        index: {
          dest: "docs/api.md"
        }
      }
    }
  }
};

/** README example: the output tree. 90.04.readme.spec.js compares it with the README. */
const OUTPUTTREE = `--+ docs
  + api.md          <= global API index
  |
  + apidir          <= per-file API documentation
    + file1.md
    + file2.md
    + subdir1
    |  + subdir1file1.md
    |
    + subdir2
       + subdir2file1.md`;

/** Returns the paths of the files in a directory tree; the column of the "+" is the depth of an entry. */
function getFiles( tree ) {
  const [ root, ...entries ] = [ ...tree.matchAll( /^([ |-]*)\+ (\S+)/gm )]
    .map(( match ) => ({ column: match[ 1 ].length, name: match[ 2 ]}));
  const parents = [{ ...root, column: -1 }];
  const files   = [ ];
  entries.forEach(({ column, name }, index ) => {
    while ( parents.at( -1 ).column >= column ) { parents.pop(); }
    if ( entries[ index + 1 ]?.column > column ) { parents.push({ column, name }); }
    else files.push([ ...parents.map(( parent ) => parent.name ), name ].join( "/" ));
  });
  return files;
}

describe( "90.03.readme.usage.spec.js", () => {
  const { src, dest, options } = CONFIG.jsdoc2md.target0;
  const sources                = getFiles( SOURCETREE );

  /** Returns the page of a source file: the same place below 'dest'. */
  const getPage = ( source ) => path.posix.join( dest, path.posix.relative( "src", source ).replace( /\.js$/, ".md" ));

  before( () => {
    sources.forEach(( source ) => {
      const name = path.posix.basename( source, ".js" );
      grunt.file.write( path.join( WORKDIR, source ),
                        `/** @module ${ name } */\n\n/** Runs ${ name }. */\nexports.run = function run() { };\n` );
    });
  });

  describe( "Testing the example of the README section 'usage' (#268)", () => {
    it( "should read the files of a directory tree", () => {
        expect( sources ).to.eql([ "src/file1.js", "src/file2.js", "src/subdir1/subdir1file1.js", "src/subdir2/subdir2file1.js" ]);
    });
    it( "should find every file of the source tree with the glob in 'src'", () => {
        expect( grunt.file.expand({ cwd: WORKDIR, filter: "isFile" }, src ).sort()).to.eql( sources );
    });
    it( "should show the index and one page per source file in the output tree", () => {
        expect( getFiles( OUTPUTTREE )).to.eql([ options.index.dest, ...sources.map( getPage )]);
    });
    it( "should render an index that links to every page of the output tree, for the module and its member", async function () {
        // jsdoc runs in a child process per source file
        this.timeout( 30000 );
        const indexdir = path.posix.dirname( options.index.dest );
        const data     = [ ];
        for ( const source of sources ) {
              const elements = await jsdoc2md.getTemplateData({ files: path.join( WORKDIR, source )});
              elements.filter(( element ) => element.meta ).forEach(( element ) => {
                element.meta.href = path.posix.relative( indexdir, getPage( source ));
              });
              data.push( ...elements );
        }
        const output = await jsdoc2md.render({ data, template: "{{>api}}", plugin: [ PLUGIN ]});
        const links  = [ ...output.matchAll( /\]\(([^)#]*)#([^)]*)\)/g )]
          .map(( match ) => `${ path.posix.join( indexdir, match[ 1 ]) }#${ match[ 2 ]}` );
        const pages  = getFiles( OUTPUTTREE ).filter(( file ) => file !== options.index.dest );
        expect( links ).to.eql( pages.flatMap(( page ) => {
          const anchor = `${ page }#module_${ path.posix.basename( page, ".md" )}`;
          return [ anchor, `${ anchor }.run` ];
        }));
    });
  });
});
