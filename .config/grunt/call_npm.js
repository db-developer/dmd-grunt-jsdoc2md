/**
 *  © 2024, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "call_npm": packs build/ into dist/ (npm
 *  pack --pack-destination).
 */

module.exports = function ( grunt, options ) {
  return {
    pack: {
      options:{
        cmd: "pack",
        args: [ `./${ options.BUILDDIR }`, "--pack-destination", `./${ options.DISTDIR }` ]     
      }
    }
  };
};
