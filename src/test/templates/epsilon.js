/*
 *  src/test/templates/epsilon.js: dmd-grunt-jsdoc2md
 *
 *  Example source for the render test (90.00.render.spec.js): global
 *  symbols, documented without a module (#168).
 *
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

/**
 *  A size in pixels.
 *
 *  @typedef {Object} Size
 *  @property {number} width  - the width
 *  @property {number} height - the height
 */

/**
 *  The default size of a {@link Box}.
 *
 *  @constant {Size}
 */
const DEFAULT_SIZE = { width: 1, height: 1 };

/**
 *  A box of a given size.
 */
class Box {

  /**
   *  Creates a box.
   *
   *  @param {Size} size the size of the box
   */
  constructor( size ) {
    this.size = size;
  }

  /**
   *  Returns the area of the box.
   *
   *  @returns {number} the area
   */
  area() {
    return this.size.width * this.size.height;
  }
}

/**
 *  Creates a box with the default size.
 *
 *  @returns {Box} the box
 */
function makeBox() {
  return new Box( DEFAULT_SIZE );
}

/**
 *  An ignored global function.
 *
 *  @ignore
 */
function ignoredBox() { }

/**
 *  A private global function.
 *
 *  @private
 */
function privateBox() { }

/**
 *  @external Undocumented
 */

module.exports = { Box, DEFAULT_SIZE, makeBox, ignoredBox, privateBox };
