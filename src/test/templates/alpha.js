/*
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Example source for the render test (90.00.render.spec.js).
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

  // the constructor stays undocumented until its link in the index is
  // fixed (#60)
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
