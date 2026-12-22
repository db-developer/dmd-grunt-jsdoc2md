/*
 *  src/test/templates/eta.js: dmd-grunt-jsdoc2md
 *
 *  Example source for the render test (90.00.render.spec.js): inline
 *  links and a type link to every form of anchor dmd gives (#191).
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
 *  Uses {@link module:delta--Timer}, its method
 *  {@link module:delta--Timer#start}, the constructor
 *  {@link module:alpha~Counter()} and the global {@link Box#area}.
 *
 *  @module eta
 */
"use strict";

const Timer = require( "./delta" );

/**
 *  Creates a started timer.
 *
 *  @param  {number} now current time in milliseconds
 *  @returns {module:delta--Timer} the timer
 */
function startTimer( now ) {
  const timer = new Timer();
  timer.start( now );
  return timer;
}

module.exports = { startTimer };
