/*
 *  src/test/templates/alpha.js: dmd-grunt-jsdoc2md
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
 *  Example module with a constant, a function and a class.
 *
 *  @module alpha
 */
"use strict";

/**
 *  Default greeting.
 *
 *  @type {string}
 */
const GREETING = "Hello";

/**
 *  Greets someone.
 *
 *  @param  {string} name name of the person to greet
 *  @returns {string} the greeting
 */
function greet( name ) {
  return `${ GREETING }, ${ name }`;
}

/**
 *  Counts up from a start value.
 */
class Counter {

  /**
   *  Creates a counter.
   *
   *  @param  {number} start start value
   */
  constructor( start ) {
    /**
     *  Current value.
     *
     *  @type {number}
     */
    this.value = start;
  }

  /**
   *  Increments the counter by one.
   *
   *  @returns {number} the new value
   */
  increment() {
    this.value += 1;
    return this.value;
  }
}

module.exports = { GREETING, greet, Counter };
