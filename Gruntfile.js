/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Gruntfile: directories passed to the task configurations in
 *  .config/grunt/ and the task chains.
 */
"use strict";

const path          = require( "path"            );
const strings       = require( "./.config/strings" );

const env = {
  BUILDDIR:     `${ strings.BUILD }`,
  CONFDIR:      `${ strings.DOT   }${ strings.CONFIG }`,
  COVERAGEDIR:  path.posix.join( `${ strings.DIST }`, `${ strings.COVERAGE }` ),
  DISTDIR:      `${ strings.DIST  }`,
  DMDDIR:       path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }`, `${ strings.DMD }` ),
  DMDTESTDIR:   path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.DMD }` ),
  LIBDIR:       path.posix.join( `${ strings.SRC   }`, `${ strings.LIB }`     ),
  PACKAGEDIR:   path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }`, `${ strings.PACKAGE }` ),
  PKGTESTDIR:   path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.PACKAGE }` ),
  SRCDIR:       `${ strings.SRC   }`,
  STRINGS:      strings,
  TEMPLATEDIR:  path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TEMPLATES }` ),
  TESTDIR:      path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.LIB }` ),
  TMPDIR:       path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }` )
};

const GRUNTCONFDIR = path.join( process.cwd(), env.CONFDIR, strings.GRUNT );

module.exports = function( grunt ) {

  require( "load-grunt-config" )( grunt, { configPath: GRUNTCONFDIR, data: env });
  require( "load-grunt-tasks"  )( grunt );

  // run test, test_dmd, build and test_package (which runs dist)
  grunt.registerTask( strings.ALL,   [ strings.TEST, strings.TESTDMD, strings.BUILD, strings.TESTPACKAGE ]);

  // run build: lint, fill build/, write build/package.json and bundle
  grunt.registerTask( strings.BUILD,  [ strings.ESLINT,      `${ strings.CLEAN }:build`,
                                         strings.MKDIR,       `${ strings.COPY  }:build`,
                                         strings.JSONFILE,    strings.BUILDRO ]);

  grunt.registerTask( strings.BUILDRO, [ `${ strings.CALL_ROLLUP }:${ strings.BUILD }` ]);

  // run coverage: lint and tests with coverage
  grunt.registerTask( strings.COVERAGE, [ strings.ESLINT,     strings.CLEAN, strings.MKDIR,
                                          `${ strings.COPY  }:test`,
                                          `${ strings.NYCMOCHA }:${ strings.TEST }` ]);

  // run default
  grunt.registerTask( strings.DEFAULT, [ strings.ALL ]);

  // run dist: remove the tgz from dist and pack build into dist
  grunt.registerTask( strings.DIST,    [ `${ strings.CLEAN }:dist`, `${ strings.CALL_NPM }:pack` ]);

  // run test
  grunt.registerTask( strings.TEST,    [ strings.CHKOUTDATED, strings.ESLINT, `${ strings.CLEAN }:test`,
                                         strings.MKDIR,       `${ strings.COPY  }:test`,
                                         `${ strings.NYCMOCHA }:${ strings.TEST }` ]);

  // run test_dmd: install the minimum dmd version of the peer dependency
  // range into the test temp directory and render the API index with it
  grunt.registerTask( strings.TESTDMD, [ `${ strings.CLEAN    }:${ strings.DMD }`,
                                         `${ strings.CALL_NPM }:${ strings.DMD }`,
                                         `${ strings.NYCMOCHA }:${ strings.DMD }` ]);

  // run test_package: pack build/ into dist/, install the tgz into the test
  // temp directory and test the installed package; run build first
  grunt.registerTask( strings.TESTPACKAGE, [ strings.DIST,
                                             `${ strings.CLEAN    }:${ strings.PACKAGE }`,
                                             `${ strings.CALL_NPM }:${ strings.INSTALL }`,
                                             `${ strings.NYCMOCHA }:${ strings.PACKAGE }` ]);
};
