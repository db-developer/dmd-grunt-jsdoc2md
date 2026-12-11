/**
 *  © 2020, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "clean": removes build/, the packed tgz
 *  in dist/, the coverage report and the test temp directory.
 */

module.exports = function ( grunt, options ) {
  return {
    build: {
      src: [ `${ options.BUILDDIR }/` ]
    },
    coverage: {
      src: [ `${ options.COVERAGEDIR }/`, `${ options.TMPDIR }/` ]
    },
    dist: {
      src: [ `${ options.DISTDIR }/*.tgz` ]
    },
    test: {
      src: [ `${ options.TMPDIR }/` ]
    }
  };
};
