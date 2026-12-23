# Frameworks

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

This page lists the frameworks and tools that `dmd-grunt-jsdoc2md` uses.
The package has no runtime dependencies: everything under
[Build and test](#build-and-test) is a devDependency, and the
[Runtime](#runtime) is provided by the caller. dmd is declared as peer
dependency with the tested range `^7.1.1`.

## Runtime

### [dmd](https://github.com/jsdoc2md/dmd)

The default template of
[jsdoc-to-markdown](https://github.com/jsdoc2md/jsdoc-to-markdown). It
loads this package as plugin and renders its partials with its own
helpers and partials. `grunt-jsdoc2md` brings dmd along when it renders
an index.

### [Handlebars](https://handlebarsjs.com/)

The template engine of dmd. The partials in `src/partials/` are
Handlebars templates, and the helpers `equals`, `sort`, `typeHref`,
`linkPages`, `select` and `indexLinks` in `src/helpers/helpers.js` are
Handlebars helpers. `indexLinks` is a block helper: it renders its
`{{else}}` block to get anchors from dmd (see
[design decisions](design-decisions.md)).

## Build and test

### [Grunt](https://gruntjs.com/)

The task runner of this repository. It runs linting, tests, coverage,
build and packaging. This entry includes the Grunt plugins in the
`devDependencies` of `package.json`. The tasks and their order are
described in [Grunt tasks](grunt.md).

### [ESLint](https://eslint.org/)

Statically analyzes the sources and finds problems before the tests run.
This project uses the recommended rules only
(`.config/eslint/eslint.config.js`).

### [mocha](https://mochajs.org/)

The test framework. The tests in `src/test/lib/` run in a fixed order,
set by their file names.

### [expect.js](https://github.com/Automattic/expect.js)

The assertion library of the unit tests.

### [nyc](https://istanbul.js.org/)

Measures code coverage while mocha runs. The thresholds are 100 % for
lines, statements, functions and branches, per file.

### [rollup.js](https://rollupjs.org/)

Bundles the entry module `src/lib/index.js` into `build/lib/index.js`
(CommonJS). The Grunt task `call_rollup` of
[grunt-call-rollup](https://github.com/db-developer/grunt-call-rollup)
runs it with `.config/rollup/rollup.config.js`.

### [@rollup/plugin-commonjs](https://github.com/rollup/plugins/tree/master/packages/commonjs)

Lets Rollup bundle the CommonJS sources.

### [jsdoc-to-markdown](https://github.com/jsdoc2md/jsdoc-to-markdown)

Renders the API index of example sources in the render tests, the way
`grunt-jsdoc2md` does. It brings dmd along, the peer dependency of this
package.

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue on
[GitHub](https://github.com/db-developer/dmd-grunt-jsdoc2md/issues).

[\[TOP\]](#frameworks) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-23 16:10 -->
