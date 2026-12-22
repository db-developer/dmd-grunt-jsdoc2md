# dmd-grunt-jsdoc2md

A dmd plugin for `grunt-jsdoc2md` that renders a global, navigable API
index across the Markdown files generated from JSDoc.

[![npm version](https://img.shields.io/npm/v/dmd-grunt-jsdoc2md?color=blue)](https://www.npmjs.com/package/dmd-grunt-jsdoc2md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![jsdoc](https://img.shields.io/static/v1?label=jsdoc&message=%20api%20&color=blue)](https://jsdoc.app/)
[![Built with Grunt](https://cdn.gruntjs.com/builtwith.svg)](https://gruntjs.com/)
![Build & Test](https://github.com/db-developer/dmd-grunt-jsdoc2md/actions/workflows/ci.yml/badge.svg)
[![codecov](https://codecov.io/gh/db-developer/dmd-grunt-jsdoc2md/branch/master/graph/badge.svg)](https://codecov.io/gh/db-developer/dmd-grunt-jsdoc2md)

[\[BOTTOM\]](#versioning) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)

This package does not generate documentation by itself. It extends the
render phase of dmd (the template engine of jsdoc-to-markdown) with
Handlebars helpers and partials that work on the complete JSDoc data of
all rendered files.

## content

- [Requirements](#requirements)
- [Getting started](#getting-started)
- [Concept and scope](#concept-and-scope)
- [Usage](#usage)
- [What this package does not do](#what-this-package-does-not-do)
- [Versioning](#versioning)

[Changelog](CHANGELOG.md)\
[Details on AI assistance during development](AI.md)\
[Pipeline diagram](FLOWCHART.md)\
[Grunt tasks and test policy](docs/grunt.md)\
[Frameworks](docs/frameworks.md)\
[Contributing](docs/contributing.md)\
[Obsidian vault](docs/obsidian.md)\
[Design decisions](docs/design-decisions.md)\
[Roadmap](docs/roadmap.md)

## requirements

- Node.js \>= 24
- dmd 7.x (`^7.1.1`), declared as peer dependency; `jsdoc-to-markdown` 9,
  a dependency of `grunt-jsdoc2md`, brings it along
- Grunt 1.x with `grunt-jsdoc2md`, which renders the documentation

## getting started

`grunt-jsdoc2md` depends on this package and passes it to dmd as plugin
on every run, together with `dmd-readable`. Installing `grunt-jsdoc2md` is
enough:

```bash
npm install grunt-jsdoc2md --save-dev
```

## concept and scope

`grunt-jsdoc2md` can render one Markdown file per source file. This scales
well for larger code bases, but leaves the generated documentation without
a single entry point.

dmd itself renders one document at a time. Its own index partials
(`main-index`, `module-index-*`, `global-index-*`, `member-index-*`)
link only within that document; they cannot link to elements
documented in other files. The partials of this package are derived
from them (see the notice for dmd in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)) and link
every element to the file it is documented in.

`dmd-grunt-jsdoc2md` closes this gap. Its entry module returns the dmd
plugin configuration with

- the Handlebars helpers `equals` and `sort`; `equals` is deprecated: use
  the dmd helper `equal`, which does the same. `equals` will be removed in
  4.0.0 at the earliest. The helper `typeHref` returns the page of the
  identifier a type names; the partials use it to link types in the
  index to the pages of their modules. The helper `linkPages` does the
  same for the inline links (`{@link}`) in module descriptions. The
  helper `select` picks the modules and global symbols the index lists.
- the Handlebars partials of the index, the main partial being `api`

dmd loads them before rendering. When `grunt-jsdoc2md` renders the index,
it passes the JSDoc data of all rendered files at once, so the partial
`api` can render a global API index that links all generated Markdown
files.

The index is symbol based (modules and their members, and global
symbols), not file based. It uses only the data and link targets that
dmd and jsdoc-to-markdown provide. Global symbols, documented without
`@module`, follow the modules in one section per kind (`Classes`,
`Constants`, `Functions`, `Typedefs` and so on), as in dmd's global
index. A section without entries is left out. Like dmd, the index skips
ignored identifiers, private ones unless the dmd option `private` is
set, and externals without description.

## usage

`grunt-jsdoc2md` renders the index in directory mode (`dest` is a
directory), unless its option `index` is `false`. Without
`index.template`, it renders the template `{{>api}}`, the main partial of
this package.

Example source structure:

```text
--+ src
  + file1.js
  + file2.js
  + subdir1
  |  + subdir1file1.js
  |
  + subdir2
     + subdir2file1.js
```

Corresponding `grunt-jsdoc2md` configuration (`.config/grunt/jsdoc2md.js`
or the `jsdoc2md` section of the Gruntfile):

```js
jsdoc2md: {
  target0: {
    src:  "src/**/*.js",
    dest: "docs/apidir/",
    options: {
      index: {
        dest: "docs/api.md"
      }
    }
  }
}
```

This configuration results in:

```text
--+ docs
  + api.md          <= global API index
  |
  + apidir          <= per-file API documentation
    + file1.md
    + file2.md
    + subdir1
    |  + subdir1file1.md
    |
    + subdir2
       + subdir2file1.md
```

During the render process:

1. `grunt-jsdoc2md` reads the JSDoc data of every source file.
2. It renders one Markdown file per source file.
3. It renders the index with the template `{{>api}}` and the JSDoc data of
   all rendered files.
4. The resulting `api.md` links to all documented modules and their
   members, and to all global symbols.

The format of the index is selected with options of the task, which
`grunt-jsdoc2md` passes on to dmd:

| Option | Values | Default |
| --- | --- | --- |
| `api-module-index-format` | `dl`, `table`, any other value: grouped | grouped |
| `member-index-format` | `list`, any other value: grouped | grouped |

`api-module-index-format` also selects the format of the sections of
global symbols.

## what this package does not do

This package intentionally does not:

- parse source code
- collect or aggregate JSDoc data itself
- generate, write or post-process Markdown files
- manage file paths or links

All links, anchors and symbol relationships come from dmd and
jsdoc-to-markdown.

## versioning

`dmd-grunt-jsdoc2md` follows [Semantic Versioning](https://semver.org/).

The public interface of the package is:

- the entry module: a function that returns the dmd plugin configuration
  (`partial` and `helper`)
- the names of the partials, especially `api`, and of the helpers
  `equals`, `sort`, `typeHref`, `linkPages` and `select`, with their
  parameters
- the options `api-module-index-format` and `member-index-format` and
  their values documented in section [usage](#usage)
- the supported Node.js and dmd versions (see [requirements](#requirements))

Not part of the public interface:

- the exact Markdown text the partials render
- the output of jsdoc-to-markdown and dmd, which follows their own releases

Changes are classified as follows:

- **Major:** removing or renaming a partial, a helper or an option value;
  changing a documented default or the documented behavior; raising the
  minimum Node.js version or the minimum dmd version.
- **Minor:** new partials, helpers or option values.
- **Patch:** bug fixes that restore documented behavior; changes of the
  rendered Markdown text; documentation; changes to build and tests that
  leave the public interface unchanged; updates of `devDependencies`.
- In doubt, a change is major.

[\[TOP\]](#dmd-grunt-jsdoc2md) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)
