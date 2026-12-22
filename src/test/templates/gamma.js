/*
 *  src/test/templates/gamma.js: dmd-grunt-jsdoc2md
 *
 *  Example source for the render test (90.00.render.spec.js).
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
 *  Example module with a typedef, an enum, a namespace, a deprecated
 *  function and a class with abstract, static and event members. See
 *  {@link module:alpha~greet}, {@link module:beta} and
 *  {@link https://jsdoc.app JSDoc}.
 *
 *  @module gamma
 */
"use strict";

/**
 *  Point in two dimensions.
 *
 *  @typedef  {Object} Point
 *  @property {number} x horizontal position
 *  @property {number} y vertical position
 */

/**
 *  Colors.
 *
 *  @readonly
 *  @enum {string}
 */
const Color = {
  /** red */
  RED:  "red",
  /** blue */
  BLUE: "blue"
};

/**
 *  Helpers grouped in a namespace.
 *
 *  @namespace
 */
const tools = {

  /**
   *  Moves a point one step to the right.
   *
   *  @param  {module:gamma~Point} p the point
   *  @returns {module:gamma~Point} the moved point
   */
  move( p ) {
    return { x: p.x + 1, y: p.y };
  }
};

/**
 *  Greets the world.
 *
 *  @deprecated use greet of module alpha
 *  @returns {string} the greeting
 */
function hello() {
  return "hello";
}

/**
 *  Base class of shapes.
 *
 *  @fires module:gamma~Shape#event:change
 */
class Shape {

  /**
   *  Area of the shape.
   *
   *  @abstract
   *  @returns {number} the area
   */
  area() {
    throw new Error( "not implemented" );
  }

  /**
   *  Creates a shape.
   *
   *  @static
   *  @returns {module:gamma~Shape} the shape
   */
  static of() {
    return new Shape();
  }
}

/**
 *  The shape changed.
 *
 *  @event module:gamma~Shape#change
 *  @type {module:gamma~Point}
 */

module.exports = { Color, tools, hello, Shape };
