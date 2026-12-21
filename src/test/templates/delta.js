/*
 *  src/test/templates/delta.js: dmd-grunt-jsdoc2md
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
 *  Example module that exports a class.
 *
 *  @module delta
 */
"use strict";

/**
 *  Measures elapsed time.
 *
 *  @alias module:delta
 */
class Timer {

  /**
   *  Starts the timer.
   *
   *  @param  {number} now current time in milliseconds
   */
  start( now ) {
    this.started = now;
  }

  /**
   *  Stops the timer.
   *
   *  @param  {number} now current time in milliseconds
   *  @returns {number} the elapsed time in milliseconds
   */
  stop( now ) {
    return now - this.started;
  }
}

module.exports = Timer;
