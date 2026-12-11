/**
 *  © 2020, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "copy": copies the documents, helpers,
 *  entry module and partials into build/, the packed tgz into the local
 *  package store (deploy) and the test templates into the test temp
 *  directory.
 */
const path      = require( "path" );

const LATEST    = "latest";
const TGZ       = "tgz"

module.exports  = function ( grunt, options ) {
  const VERSION = options.package.version;
  const PACKAGE = options.package.name.replace( "@", "" ).replace( "/", "-" );
  const PKGSDIR = path.join( "..", "..", "_packages_" );

  return {
    build: {
      files: [
        {
          src:      [ "*.md", "LICENSE" ],
          dest:     `${ options.BUILDDIR }/`
        },{
          expand:   true,
          flatten:  true,
          filter:   "isFile",
          src:      [ `src/helpers/**/*.js` ],
          dest:     `${ options.BUILDDIR }/helpers/`
        },{
          expand:   true,
          flatten:  true,
          src:      [ `src/lib/*.js` ],
          dest:     `${ options.BUILDDIR }/lib/`
        },{
          expand:   true,
          flatten:  true,
          src:      [ `src/partials/**/*.hbs` ],
          dest:     `${ options.BUILDDIR }/partials/`
        }
      ]
    },
    deploy: {
      files: [
        {
          src:  `${ options.DISTDIR }/${ PACKAGE }-${ VERSION }.${ TGZ }`,
          dest: `${ PKGSDIR }/${ PACKAGE }-${ VERSION }.${ TGZ }`
        }, {
          src:  `${ options.DISTDIR }/${ PACKAGE }-${ VERSION }.${ TGZ }`,
          dest: `${ PKGSDIR }/${ PACKAGE }-${ LATEST  }.${ TGZ }`
        }
      ]
    },
    test: {
      expand: true,
      cwd:    `${ options.TEMPLATEDIR }/`,
      src:    `*`,
      dest:   `${ options.TMPDIR }/`
    }
  }
};
