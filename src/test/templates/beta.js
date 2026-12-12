/*
 *  src/test/templates/beta.js: dmd-grunt-jsdoc2md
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

/**
 *  Creates a counter of module alpha.
 *
 *  @param  {number} start start value
 *  @returns {module:alpha~Counter} the counter
 */
function create( start ) {
  return new ( require( "./alpha" ).Counter )( start );
}

/**
 *  Creates counters of module alpha.
 *
 *  @param  {Array.<number>} starts start values
 *  @returns {Array.<module:alpha~Counter>} the counters
 */
function createAll( starts ) {
  return starts.map( create );
}

module.exports = { add, double, create, createAll };
