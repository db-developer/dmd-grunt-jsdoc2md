/**
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "check_outdated": fails when a
 *  dependency is outdated.
 */

module.exports = function ( grunt, options ) {
  return {
    always: {
      options: {
        checkoutdated: {
          columns:    [ "name" , "current", "wanted", "latest" ]
        }
      }
    }
  };
};
