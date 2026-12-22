/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "copy": copies the documents, helpers,
 *  entry module and partials into build/ and the test templates into the
 *  test temp directory.
 */

module.exports  = function ( grunt, options ) {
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
    test: {
      expand: true,
      cwd:    `${ options.TEMPLATEDIR }/`,
      src:    `*`,
      dest:   `${ options.TMPDIR }/`
    }
  }
};
