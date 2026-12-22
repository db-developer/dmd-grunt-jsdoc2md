/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "clean": removes build/, the packed tgz
 *  in dist/, the coverage report, the test temp directory, the package
 *  installed by the task "test_package" and the dmd installed by the task
 *  "test_dmd".
 */

module.exports = function ( grunt, options ) {
  const { DMD, PACKAGE } = options.STRINGS;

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
    [ DMD ]: {
      src: [ `${ options.DMDDIR }/` ]
    },
    [ PACKAGE ]: {
      src: [ `${ options.PACKAGEDIR }/` ]
    },
    test: {
      src: [ `${ options.TMPDIR }/` ]
    }
  };
};
