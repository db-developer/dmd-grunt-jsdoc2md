/**
 *  © 2024, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "call_npm": packs build/ into dist/ (npm
 *  pack --pack-destination), and installs the packed tgz into the test temp
 *  directory for the task "test_package".
 */

module.exports = function ( grunt, options ) {
  const { INSTALL } = options.STRINGS;
  const tgz         = `${ options.package.name }-${ options.package.version }.tgz`;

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
    }
  };
};
