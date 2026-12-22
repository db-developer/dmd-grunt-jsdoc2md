/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "call_npm": packs build/ into dist/ (npm
 *  pack --pack-destination), installs the packed tgz into the test temp
 *  directory for the task "test_package", and the minimum dmd version of
 *  the peer dependency range for the task "test_dmd".
 */

module.exports = function ( grunt, options ) {
  const { DMD, INSTALL } = options.STRINGS;
  const tgz              = `${ options.package.name }-${ options.package.version }.tgz`;
  // lower bound of the caret range "^X.Y.Z"; test_dmd checks the installed version
  const dmdmin           = options.package.peerDependencies[ DMD ].replace( /^\^/, "" );

  return {
    pack: {
      options:{
        cmd: "pack",
        args: [ `./${ options.BUILDDIR }`, "--pack-destination", `./${ options.DISTDIR }` ]
      }
    },
    // the package has no dependencies; its peer dependency dmd is brought by
    // the caller, here by the devDependency jsdoc-to-markdown
    [ INSTALL ]: {
      options:{
        cmd: INSTALL,
        args: [ `./${ options.DISTDIR }/${ tgz }`, "--prefix", `./${ options.PACKAGEDIR }`,
                "--no-save", "--no-package-lock", "--legacy-peer-deps",
                "--ignore-scripts", "--no-audit", "--no-fund" ]
      }
    },
    // dmd and its dependencies, from the registry
    [ DMD ]: {
      options:{
        cmd: INSTALL,
        args: [ `${ DMD }@${ dmdmin }`, "--prefix", `./${ options.DMDDIR }`,
                "--no-save", "--no-package-lock",
                "--ignore-scripts", "--no-audit", "--no-fund" ]
      }
    }
  };
};
