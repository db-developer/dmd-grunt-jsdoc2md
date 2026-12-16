/**
 *  © 2019, db-developer.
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
  COVERAGEDIR:  path.join( `${ strings.DIST }`, `${ strings.COVERAGE }` ),
  DISTDIR:      `${ strings.DIST  }`,
  LIBDIR:       path.join( `${ strings.SRC   }`, `${ strings.LIB }`     ),
  PACKAGEDIR:   path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }`, `${ strings.PACKAGE }` ),
  PKGTESTDIR:   path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.PACKAGE }` ),
  SRCDIR:       `${ strings.SRC   }`,
  STRINGS:      strings,
  TEMPLATEDIR:  path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TEMPLATES }` ),
  TESTDIR:      path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.LIB }` ),
  TMPDIR:       path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }` )
};

const GRUNTCONFDIR = path.join( process.cwd(), env.CONFDIR, strings.GRUNT );

module.exports = function( grunt ) {

  require( "load-grunt-config" )( grunt, { configPath: GRUNTCONFDIR, data: env });
  require( "load-grunt-tasks"  )( grunt );

  // run test, build and test_package (which runs dist)
  grunt.registerTask( strings.ALL,   [ strings.TEST, strings.BUILD, strings.TESTPACKAGE ]);

  // run build: lint, fill build/, write build/package.json and bundle
  grunt.registerTask( strings.BUILD,  [ strings.ESLINT,      `${ strings.CLEAN }:build`,
                                         strings.MKDIR,       `${ strings.COPY  }:build`,
                                         strings.JSONFILE,    strings.BUILDRO ]);

  grunt.registerTask( strings.BUILDRO, [ strings.ROLLUP  ]);

  // run coverage: lint and tests with coverage
  grunt.registerTask( strings.COVERAGE, [ strings.ESLINT,     strings.CLEAN, strings.MKDIR,
                                          `${ strings.NYCMOCHA }:${ strings.TEST }` ]);

  // run default
  grunt.registerTask( strings.DEFAULT, [ strings.ALL ]);

  // run dist: remove the tgz from dist and pack build into dist
  grunt.registerTask( strings.DIST,    [ `${ strings.CLEAN }:dist`, `${ strings.CALL_NPM }:pack` ]);

  // run test
  grunt.registerTask( strings.TEST,    [ strings.CHKOUTDATED, strings.ESLINT, `${ strings.CLEAN }:test`,
                                         strings.MKDIR,       `${ strings.COPY  }:test`,
                                         `${ strings.NYCMOCHA }:${ strings.TEST }` ]);

  // run test_package: pack build/ into dist/, install the tgz into the test
  // temp directory and test the installed package; run build first
  grunt.registerTask( strings.TESTPACKAGE, [ strings.DIST,
                                             `${ strings.CLEAN    }:${ strings.PACKAGE }`,
                                             `${ strings.CALL_NPM }:${ strings.INSTALL }`,
                                             `${ strings.NYCMOCHA }:${ strings.PACKAGE }` ]);
};
