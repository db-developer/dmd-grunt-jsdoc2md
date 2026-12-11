/*
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Example source for the render test (90.00.render.spec.js).
 */
/**
 *  Example module with two functions.
 *
 *  @module beta
 */
"use strict";

/**
 *  Adds two numbers.
 *
 *  @param  {number} a first summand
 *  @param  {number} b second summand
 *  @returns {number} the sum
 */
function add( a, b ) {
  return a + b;
}

/**
 *  Doubles a number.
 *
 *  @param  {number} n the number
 *  @returns {number} twice the number
 */
function double( n ) {
  return add( n, n );
}

module.exports = { add, double };
