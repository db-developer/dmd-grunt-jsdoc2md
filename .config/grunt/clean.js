/**
 *  © 2020, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "clean": removes build/, the packed tgz
 *  in dist/, the coverage report, the test temp directory and the package
 *  installed by the task "test_package".
 */

module.exports = function ( grunt, options ) {
  const { PACKAGE } = options.STRINGS;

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
    [ PACKAGE ]: {
      src: [ `${ options.PACKAGEDIR }/` ]
    },
    test: {
      src: [ `${ options.TMPDIR }/` ]
    }
  };
};
