/**
 *  src/helpers/helpers.js: dmd-grunt-jsdoc2md
 *
 *  Public interface: the exported Handlebars helpers, registered by dmd
 *  through the glob of the entry module; deprecated helpers until their
 *  removal.
 *
 *  Collection of custom Handlebars helper functions used by the
 *  dmd-grunt-jsdoc2md template during documentation rendering.
 *
 *  This module provides small, stateless utility helpers intended
 *  for use inside Handlebars partials (e.g. comparisons, sorting).
 *  It does not perform data aggregation, rendering control, or I/O
 *  operations and contains no dmd or Grunt integration logic itself.
 * 
 *  @module dmd-grunt-jsdoc2md/helpers/helpers
 *
 *//*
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
 *  The README section of the helper `indexLinks`, named by its error
 *  messages (#191).
 *
 *  @constant {string}
 */
const INDEXLINKS_README = "https://github.com/db-developer/dmd-grunt-jsdoc2md#the-helper-indexlinks";

/**
 *  Compares two values for strict equality.
 *
 *  This helper is intended for use in Handlebars templates during the
 *  dmd-grunt-jsdoc2md render process. It returns a boolean indicating
 *  whether the two provided contexts are strictly equal (`===`).
 *
 *  @function equals
 *  @memberof module:dmd-grunt-jsdoc2md/helpers/helpers
 *  @param {*} context1 - The first value to compare.
 *  @param {*} context2 - The second value to compare.
 *  @param {Object} options - Handlebars options object.
 *  @param {Function} options.fn - Block function provided by Handlebars.
 *  @returns {boolean} True if `context1` and `context2` are strictly equal, otherwise false.
 *  @deprecated Use the dmd helper `equal`, which does the same; `equals`
 *    will be removed in 4.0.0 at the earliest.
 */
module.exports.equals = function equals ( context1, context2, options ) {
  return context1 === context2;
}

/**
 *  Returns the page of the identifier a type names, for links in the API
 *  index (#92).
 *
 *  dmd's `link` partial links a type to the anchor of its identifier
 *  only, which does not exist in the API index. The type partials of this
 *  package put the page in front of that anchor. The identifier is looked
 *  up as dmd's `link` helper does: for a type expression such as
 *  `Array.<module:x>` the type in the angle brackets, first by `id`, then
 *  by `longname`, without ignored identifiers and, unless the dmd option
 *  `private` is set, without private ones. The page is `meta.href` of the
 *  identifier, or of its parent if it has no `meta` (a class constructor).
 *
 *  @function typeHref
 *  @memberof module:dmd-grunt-jsdoc2md/helpers/helpers
 *  @param {string} type - The type, as dmd passes it to its `link` partial.
 *  @param {Object} options - Handlebars options object.
 *  @param {Object} options.data - Handlebars data; `root` holds the template data.
 *  @returns {string} The page of the identifier; an empty string if `type`
 *    is not a string, names no identifier of the template data, or neither
 *    the identifier nor its parent has `meta.href`.
 *  @throws {TypeError} If `options` or `options.data` is missing.
 *  @deprecated Use the block helper `indexLinks` on the `url` of dmd's
 *    `link` block, which takes the lookup from dmd instead of repeating it
 *    (#191); `typeHref` will be removed in 4.0.0 at the earliest.
 */
module.exports.typeHref = function typeHref( type, options ) {
  if ( ! options || ! options.data ) {
       throw new TypeError( "typeHref: options.data is missing" );
  }
  if ( typeof type !== "string" ) { return ""; }

  // a type expression such as Array.<module:x> names the type in the
  // angle brackets, as in dmd's _link
  const inner    = type.match( /.*?<(.*?)>/ );
  const namepath = inner ? inner[ 1 ] : type;
  const root     = templateData( options );
  const visible  = visibleIdentifiers( root );
  const target   = visible.find(( element ) => element.id       === namepath ) ||
                   visible.find(( element ) => element.longname === namepath );
  if ( ! target ) { return ""; }
  return pageOf( target, root );
}

/**
 *  Puts the page of the target in front of every anchor link of a
 *  Markdown text, for inline links in the API index (#166).
 *
 *  dmd's `inlineLinks` helper turns `{@link <namepath>}` into a Markdown
 *  link to the anchor of its identifier only (`[name](#anchor)`), which
 *  does not exist in the API index. Use it on the result of `inlineLinks`:
 *  `{{{md (linkPages (inlineLinks description))}}}`. The anchor is matched
 *  against the anchors dmd's `anchorName` helper gives the identifiers of
 *  the template data, without ignored identifiers and, unless the dmd
 *  option `private` is set, without private ones; inherited identifiers
 *  have the anchor of their original and are skipped. The page is
 *  `meta.href` of the identifier, or of its parent if it has no `meta` (a
 *  class constructor). Other links stay unchanged.
 *
 *  @function linkPages
 *  @memberof module:dmd-grunt-jsdoc2md/helpers/helpers
 *  @param {string} text - Markdown text, as dmd's `inlineLinks` returns it.
 *  @param {Object} options - Handlebars options object.
 *  @param {Object} options.data - Handlebars data; `root` holds the template data.
 *  @returns {string} The text with the page in front of every anchor link
 *    that names an identifier with a page; `text` itself if it is not a
 *    string (a module without description).
 *  @throws {TypeError} If `options` or `options.data` is missing.
 *  @deprecated Use the block helper `indexLinks`, which takes the anchors
 *    from dmd instead of repeating its rules (#191); `linkPages` will be
 *    removed in 4.0.0 at the earliest.
 */
module.exports.linkPages = function linkPages( text, options ) {
  if ( ! options || ! options.data ) {
       throw new TypeError( "linkPages: options.data is missing" );
  }
  if ( typeof text !== "string" ) { return text; }

  const root    = templateData( options );
  const visible = visibleIdentifiers( root ).filter(( element ) => element.id && ! element.inherited );
  return text.replace( /\]\(#([^)\s]+)\)/g, ( link, anchor ) => {
    const target = visible.find(( element ) => anchorName( element ) === anchor );
    const page   = target ? pageOf( target, root ) : "";
    return page ? `](${ page }#${ anchor })` : link;
  });
}

/**
 *  Puts the page of the target in front of anchor links, for links in the
 *  API index (#191).
 *
 *  dmd links an identifier to its anchor only (`#anchor`), which does not
 *  exist in the API index. This block helper puts the page of the
 *  identifier in front of the anchor, in two inputs:
 *
 *  - a Markdown text, as dmd's `inlineLinks` returns it: every link
 *    `[caption](#anchor)` gets the page:
 *    `{{#indexLinks (inlineLinks description)}}{{{md this}}}{{else}}{{anchorName}}{{/indexLinks}}`
 *  - a bare `url`, as dmd's `link` block gives it:
 *    `{{#link to}}[{{name}}]({{#indexLinks url}}{{{this}}}{{else}}{{anchorName}}{{/indexLinks}}){{/link}}`
 *
 *  The anchors come from dmd: the helper renders the `{{else}}` block,
 *  which must be `{{anchorName}}`, for every identifier of the template
 *  data, and matches the anchor of the link against them. Identifiers
 *  without `id` are skipped, as dmd's `anchorName` needs one, and so are
 *  inherited identifiers, which have the anchor of their original. Which
 *  identifiers are linked at all is decided by dmd as well. The page is
 *  `meta.href` of the identifier, or of its parent if it has no `meta` (a
 *  class constructor). Other links stay unchanged. The main block is
 *  rendered with the result.
 *
 *  @function indexLinks
 *  @memberof module:dmd-grunt-jsdoc2md/helpers/helpers
 *  @param {string} text - A Markdown text, as dmd's `inlineLinks` returns
 *    it, or a `url` of dmd's `link` block.
 *  @param {Object} options - Handlebars options object.
 *  @param {Object} options.data - Handlebars data; `root` holds the template data.
 *  @param {Function} options.fn - The main block, rendered with the result.
 *  @param {Function} options.inverse - The `{{else}}` block, rendered with
 *    an identifier; it must render its anchor (`{{anchorName}}`).
 *  @returns {string} The main block, rendered with the text with the page in
 *    front of every anchor link that names an identifier with a page; with
 *    `text` itself if it is not a string (a module without description).
 *  @throws {TypeError} If `options` or `options.data` is missing, if the
 *    helper is not used as block helper (in a subexpression), or if the
 *    `{{else}}` block renders no anchor.
 */
module.exports.indexLinks = function indexLinks( text, options ) {
  if ( ! options || ! options.data ) {
       throw new TypeError( "indexLinks: options.data is missing" );
  }
  if ( typeof options.fn !== "function" || typeof options.inverse !== "function" ) {
       throw new TypeError( `indexLinks must be used as block helper, see ${ INDEXLINKS_README }` );
  }
  const root        = templateData( options );
  const identifiers = root.filter(( element ) => element.id && ! element.inherited );
  const anchorOf    = ( element ) => {
          const anchor = options.inverse( element, { data: options.data });
          return anchor === undefined || anchor === null ? "" : String( anchor ).trim();
        };
  // without {{else}} block, Handlebars renders an empty string
  if ( identifiers.length > 0 && ! anchorOf( identifiers[ 0 ])) {
       throw new TypeError( `indexLinks: the {{else}} block must render {{anchorName}}, see ${ INDEXLINKS_README }` );
  }
  if ( typeof text !== "string" ) { return options.fn( text ); }

  let anchors;
  const pageFor = ( anchor ) => {
          // the first identifier with an anchor wins
          anchors = anchors || new Map( identifiers.map(( element ) => [ anchorOf( element ), element ]).reverse());
          const target = anchors.get( anchor );
          return target ? pageOf( target, root ) : "";
        };
  const bare    = text.match( /^#(\S+)$/ );
  const linked  = bare ? pageFor( bare[ 1 ]) + text
                       : text.replace( /\]\(#([^)\s]+)\)/g, ( link, anchor ) => {
                           const page = pageFor( anchor );
                           return page ? `](${ page }#${ anchor })` : link;
                         });
  return options.fn( linked );
}

/**
 *  Returns the identifiers of a list that the API index shows, for the
 *  module and global sections of the API index (#168).
 *
 *  dmd's selectors (`modules`, `globals`) always read the unsorted
 *  template data. This helper selects from the list it gets, e.g. the
 *  template data sorted by the helper `sort`, so that the order is kept,
 *  and an `#each` over its result knows its first and last entry:
 *  `{{#each (select this kind="module")}}`. Like dmd's selectors, it
 *  returns the identifiers that match every property of the hash, without
 *  ignored identifiers, without private ones unless the dmd option
 *  `private` is set, and without externals that have no description.
 *
 *  @function select
 *  @memberof module:dmd-grunt-jsdoc2md/helpers/helpers
 *  @param {Array<Object>} context - The identifiers to select from.
 *  @param {Object} options - Handlebars options object.
 *  @param {Object} options.hash - The properties the identifiers must have.
 *  @param {Object} options.data - Handlebars data; `root` holds the template data.
 *  @returns {Array<Object>} A new array with the selected identifiers, in
 *    the order of `context`.
 *  @throws {TypeError} If `options`, `options.data` or `options.hash` is
 *    missing, or if `context` is not an array.
 */
module.exports.select = function select( context, options ) {
  if ( ! options || ! options.data ) {
       throw new TypeError( "select: options.data is missing" );
  }
  if ( ! options.hash ) {
       throw new TypeError( "select: options.hash is missing" );
  }
  if ( ! Array.isArray( context )) {
       const type = context === null ? "null" : typeof context;
       throw new TypeError( `select: context must be an array, got ${ type }` );
  }
  const query = Object.entries( options.hash );
  return visibleIdentifiers( context, templateData( options ))
           .filter(( element ) => query.every(([ property, value ]) => element[ property ] === value ))
           .filter(( element ) => element.kind !== "external" || !! element.description );
}

/**
 *  Returns the template data of a helper call.
 *
 *  @param  {Object} options Handlebars options object with `data`
 *  @returns {Array<Object>} `options.data.root`, or an empty array if it
 *    is not an array
 */
function templateData( options ) {
  return Array.isArray( options.data.root ) ? options.data.root : [ ];
}

/**
 *  Returns the identifiers dmd links to: without ignored identifiers and,
 *  unless the dmd option `private` is set, without private ones.
 *
 *  @param  {Array<Object>} list the identifiers, default the template data
 *  @param  {Array<Object>} root the template data, which holds the dmd
 *                               options
 *  @returns {Array<Object>} the visible identifiers
 */
function visibleIdentifiers( list, root = list ) {
  const all = !!( root.options && root.options.private );
  return list.filter(( element ) => ! element.ignore && ( all || element.access !== "private" ));
}

/**
 *  Returns the page of an identifier: `meta.href` of the identifier, or of
 *  its parent if it has no `meta` (a class constructor).
 *
 *  @param  {Object}        target the identifier
 *  @param  {Array<Object>} root   the template data
 *  @returns {string} the page; an empty string if neither has `meta.href`
 */
function pageOf( target, root ) {
  const owner = target.meta ? target : root.find(( element ) => element.id === target.memberof );
  return ( owner && owner.meta && owner.meta.href ) || "";
}

/**
 *  Returns the anchor of an identifier as dmd's `anchorName` helper builds
 *  it for identifiers that are not inherited.
 *
 *  @param  {Object} element the identifier, with `id`
 *  @returns {string} the anchor, without `#`
 */
function anchorName( element ) {
  return ( element.isExported ? "exp_" : "" ) +
         ( element.kind === "constructor" ? "new_" : "" ) +
         element.id.replace( /:/g,     "_"    )
                   .replace( /~/g,     ".."   )
                   .replace( /\(\)/g,  "_new" )
                   .replace( /#/g,     "+"    );
}

/**
 *  Sorts an array of objects by a specified property and passes the result
 *  to the Handlebars block function.
 *
 *  This helper is intended for use in Handlebars templates during the
 *  dmd-grunt-jsdoc2md render process. If the `by` property is provided in
 *  `options.hash`, the array is sorted by that property; otherwise, the
 *  original array is passed through. Elements whose property is `null` or
 *  `undefined` go to the end, in their original order (#170).
 *
 *  @function sort
 *  @memberof module:dmd-grunt-jsdoc2md/helpers/helpers
 *  @param {Array<Object>} context - The array of objects to sort.
 *  @param {Object} options - Handlebars options object.
 *  @param {Object} options.hash - Hash of named parameters.
 *  @param {string} [options.hash.by] - Property name to sort by (optional).
 *  @param {Function} options.fn - Handlebars block function to call with the sorted array.
 *  @returns {*} The result of calling `options.fn` with the sorted (or original) array.
 *  @throws {TypeError} If `options`, `options.fn` or `options.hash` is missing,
 *    or if `context` is not an array.
 *  @throws {Error} If a comparison of the property fails; the original error
 *    is passed on as `cause`.
 */
module.exports.sort = function sort( context, options ) {
  if ( ! options || typeof options.fn !== "function" ) {
       throw new TypeError( "sort must be used as block helper: options.fn is missing" );
  }
  if ( ! options.hash ) {
       throw new TypeError( "sort: options.hash is missing" );
  }
  if ( ! Array.isArray( context )) {
       const type = context === null ? "null" : typeof context;
       throw new TypeError( `sort: context must be an array, got ${ type }` );
  }
  if ( ! options.hash.by ) {
       return options.fn( context );
  }
  const property = options.hash.by;
  const sorted   = [ ...context ].sort(( first, second ) => {
          try {
            // missing values go to the end; the sort is stable, so they
            // keep their order (#170)
            const firstMissing  = first[ property ]  === null || first[ property ]  === undefined;
            const secondMissing = second[ property ] === null || second[ property ] === undefined;
            if ( firstMissing || secondMissing ) { return firstMissing - secondMissing; }
            if ( first[ property ] < second[ property ]) { return -1; }
            if ( first[ property ] > second[ property ]) { return  1; }
            return 0;
          }
          catch ( error ) {
            throw new Error( `sort: cannot compare property "${ property }"`, { cause: error });
          }
        });
  return options.fn( sorted );
}
