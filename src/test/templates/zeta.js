/*
 *  src/test/templates/zeta.js: dmd-grunt-jsdoc2md
 *
 *  Example source for the render test (90.00.render.spec.js): an ignored
 *  module, which dmd does not document and the index does not list
 *  (#168).
 *
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
/**
 *  Example module that is ignored.
 *
 *  @module zeta
 *  @ignore
 */
"use strict";

/**
 *  Returns zero.
 *
 *  @returns {number} zero
 */
function zero() {
  return 0;
}

module.exports = { zero };
