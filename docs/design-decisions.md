# Design decisions

[\[BOTTOM\]](#feedback) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

## One developer, many projects

This project is developed and maintained by one developer, together
with a number of other projects. Many conventions and best practices
assume a team: a second person who reviews, a division of roles,
process steps that coordinate several people.

One person can keep many projects maintainable only if they all work
the same way. Where a common practice only coordinates people, or costs
a single maintainer more than it brings, the projects deviate from it on
purpose, and they all deviate in the same way.

- The decisions below apply to all projects. This file comes from a
  shared template and is the same in every project, except for the
  section
  [Addendum: decisions of this project](#addendum-decisions-of-this-project).

## Decisions for all projects

### This file is not part of the published package

**Context:** These decisions explain the project to reviewers of the
repository. Users of the package do not benefit from the explanations.

**Decision:** `docs/design-decisions.md` is not part of the published
package (e.g. not listed in `files` in `package.json`).

**Consequences:** This file resides in the repository only.

### The CHANGELOG section [Unreleased] is a template

**Context:** `CHANGELOG.md` follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). There,
upcoming changes are collected in the section `[Unreleased]`, which is
renamed to the new version on release.

**Decision:** `[Unreleased]` is never filled. It always holds one
placeholder entry for each of the categories Added, Changed, Deprecated,
Removed, Fixed and Security. As soon as work on the next version starts,
a section `## [<next version>] - \<date\>` is created directly below it,
and every change is recorded there. On release, `\<date\>` becomes the
release date and subsections without real entries are dropped.

**Reason:** The block at the top is a template for quick manual copy and
paste: copy it, set the next version, fill in the entries. The version
in progress is visible in its heading at all times, and the version of
the next release is chosen from its entries.

**Consequences:** Reviewers always see `[Unreleased]` with placeholders
only; this is intended.

### No pull request template

**Context:** GitHub offers a pull request template
(`.github/pull_request_template.md`) that asks every pull request for the
same checkpoints, e.g. the SemVer level, a CHANGELOG entry and updated
documentation.

**Decision:** The projects have no pull request template (see
[One developer, many projects](#one-developer-many-projects)).

**Reason:** One developer opens, reviews and merges every pull request;
the checks are part of that work and need no form.

**Consequences:** A pull request from someone else gets these checks in
the review.

### Grunt packages: the build bundles the entry module

**Context:** A Grunt plugin could be published from its sources as they
are. Bundling the entry module with Rollup looks like more build effort
than such a package needs.

**Decision:** All Grunt packages are built and packed by the same
process, which bundles the entry module. A package deviates from it only
for a reason.

**Reason:** One process for all packages is easier to maintain than a
simpler process per package. The process and its steps:
[docs/grunt.md](grunt.md#the-build-bundles-the-entry-module-with-rollup).

### Grunt packages: tests fail on outdated dependencies

**Context:** The Grunt task `test` starts with `check_outdated`. It fails
as soon as one dependency is behind its latest version, before any test
runs, also without a change to the code.

**Decision:** `check_outdated` is a gate of the test run, and therefore
of CI and of the release workflow.

**Reason:** A test run fails for every reason that makes a release
questionable, outdated tools and libraries included. Details and how to
resolve it:
[docs/grunt.md](grunt.md#tests-fail-on-outdated-dependencies).

### Grunt packages: functions of a module call each other through `module.exports`

**Context:** Inside a module in `src/lib/`, a function calls another
function of the same module as `module.exports.<name>(...)`, not by its
local name.

**Decision:** Every function of a module in `src/lib/` is exported, and
functions of the same module call each other through `module.exports`.
The only exception are names that start with `_` (e.g. `_init_STRINGS`
and `_STRINGS`): such a function or constant is module-private. It is
never exported, and only its own module uses it, by its local name.

**Reason:** A test can replace a single function and check the caller in
isolation, without a file system or a child process behind it. A
replacement that throws reaches the error branches of the caller, so
100 % coverage needs no `istanbul ignore`. The prefix `_` shows at a
glance what is never exported; it is meant for parts that no test needs
to replace, such as the initializer of a string table.

**Consequences:** Functions that only serve their own module are exported
as well. They are not reachable from outside the package: the bundled
entry module exports only what the package offers. A helper function that
other functions or modules use, or that a test checks on its own, gets no
`_`; it is exported, e.g. from `src/lib/utils.js`. A test that replaces a
function on the module it got from `require` restores the original
afterwards, or the replacement leaks into later tests. A project that has
proxyquire may load its own copy of the module instead. A function that
another module copied at load time is not affected by a replacement.

### Grunt packages: tests rule out `undefined` and `null` explicitly

**Context:** Tests check the exports of a module and the values it
returns with a chain of assertions, e.g.
`expect( x ).not.to.be( undefined )`, `expect( x ).not.to.be( null )`,
`expect( x ).to.be.a( "function" )`. The type check alone fails for
`undefined` and `null` as well, so the first two look redundant.

**Decision:** Where a test checks the contract of a module (an export,
the type of a returned value), it rules out `undefined` and `null` in
assertions of their own before it checks the type.

**Reason:** The test states which values the contract excludes, not only
which type it expects. A missing or nulled export reads as a broken
contract at first sight, and the exclusions still hold if the type check
is changed later.

**Consequences:** The assertions overlap on purpose. They are not merged
into the type check.

### Grunt packages: asynchronous tests use explicit Promise chains

**Decision:** Tests of asynchronous functions use Promise chains with
mocha's `done` callback, not `async`/`await`, in all projects (see
[One developer, many projects](#one-developer-many-projects)).

**Reason:** The maintainer reads them more easily: each outcome has a
visible branch, and an expected rejection fails on the success branch
with `Should be rejected!` instead of passing by accident.

**Consequences:** Every chain ends with
`.catch(( error ) => { done( error ); })`, otherwise a failed assertion
shows up as a timeout. Hooks may use `async`.

### Grunt packages: no helper where the natural flow decides

**Context:** A Grunt plugin passes its options on to a library, e.g.
Rollup, npm or check-outdated. A Grunt configuration is data, and none of
these libraries can take a function.

**Decision:** The plugins have no helpers that check, convert or reject a
value that the normal flow already decides (see
[One developer, many projects](#one-developer-many-projects)). How a
plugin copies its options, and what then happens to a function or to an
option it does not know, differs between the plugins; each describes it in
its [addendum](#addendum-decisions-of-this-project).

**Reason:** Less code means less to test. Every helper needs its own
tests for every kind of value, and a second check of the same thing can
disagree with the first.

**Consequences:** The behavior follows Node.js: a message of Node.js does
not name the option, and if Node.js changes its behavior, the plugins
change with it. Values that only the documentation defines (a required
option, `true` or `false` for a switch) are still checked, because no flow
decides them.

### Grunt packages: a plugin does not run itself in its own build

**Context:** The grunt plugins use each other in their builds, e.g.
`jsdoc2md` for `docs`, `nyc_mocha` for `test`, `jsonfile` for `build`,
`call_npm` for `dist` and `check_outdated` for `test`.

**Decision:** A plugin is not a devDependency of itself and does not run
itself as a Grunt task in its own repository. Where the other plugins
use it, its repository takes another route: its own tests, a shell call
or a task in `Gruntfile.js`.

**Reason:** A plugin that builds itself with a published version of
itself depends on its own previous release; a broken release could no
longer build its fix.

**Consequences:** The task chains of these plugins differ from those of
the others at that point. In grunt-jsdoc2md, `grunt docs` only runs
ESLint; the API documentation is written by the tests.

### The repository contains `.obsidian/`

**Context:** The repository contains the folder `.obsidian/`, with the
vault configuration and the code of its community plugins. It is not
needed to build or to use the package.

**Decision:** The folder stays in the repository. It is not part of the
npm package.

**Reason:** The repository is an Obsidian vault, the common interface
for people and coding agents (see
[docs/obsidian.md](obsidian.md#why-obsidian)). `.obsidian/` makes it
work the same for all contributors.

### Complete doc comments come at the cost of long modules

**Context:** Every module, function and constant has a doc comment
(JSDoc or TSDoc), internal ones included. The comments may take more
lines than the code.

**Decision:** The doc comments stay complete: parameters, return values,
errors, edge cases and the issue behind a behavior.

**Reason:** There is no second developer to ask. Whoever maintains the
code, the developer months later or a coding agent in a new session,
has only what the code says. The API documentation is generated from
the same comments.

**Consequences:** Line counts may overstate the size of the code.
Modules are not split because of long comments.

### "Public" has two meanings

**Context:** The projects are open source. Statements such as "not
part of the public interface" or "available for 3rd party access" can
read as if parts of the package were hidden, or as if they contradicted
each other.

**Decision:** "Public" is used in two meanings:

- **Published:** everything in the package is public. Every change to a
  file of the package that affects its users is recorded in
  `CHANGELOG.md`, whether or not the file offers a public interface.
- **Public interface:** the interfaces that developers are recommended
  to use. A source file that offers a public interface says so in its
  header. A file whose interfaces are not public may say so. A file
  without such a statement does not offer a public interface.

**Reason:** Any interface may change, as long as the change is
documented. The statement tells developers which interfaces are meant
for them; it is needed only in the few files that offer them, not in
every internal module.

**Consequences:** A header without a statement is no defect. Using an
interface that is not public works, but it is not recommended.

### The code formatting is the author's own

**Context:** The code is not formatted like the output of common
formatters. Among other things, imports, declarations and constants are
aligned like tables, conditions have more parentheses than the language
needs, and comments of several lines are always blocks.

**Decision:** This formatting is the personal choice of the author and
intended.

**Reason:** The author maintains all projects alone and reads code
faster in this form.

**Consequences:** The formatting is no defect and no subject of reviews.
Formatters such as Prettier are not used, because they would remove the
alignment. A changed name can move the lines around it, so diffs may be
larger than the change itself; this is accepted.

## Addendum: decisions of this project

<!-- addendum begin -->

### The packed package is tested

**Context:** The tests of the Grunt packages run against the source tree
`src/`. npm gets the packed `build/`, which differs from it: a bundled
entry module, the partials copied flat into one folder, a generated
`package.json`.

**Decision:** This package also tests the packed tgz: the Grunt task
`test_package` installs it into `src/test/tmp/package/` and runs the
tests in `src/test/package/` against it. CI runs it, and the release
publishes only the tested tgz.

**Reason:** The helpers and partials are no Node.js modules. dmd finds
them only through the globs of the entry module, so whether they find
each other is decided by the layout of the package, not of `src/`.
Details: [docs/grunt.md](grunt.md#deviations).

### The partials use internals of dmd

**Context:** The partials call helpers and partials of dmd, e.g. the
helpers `sig`, `anchorName`, `link`, `inlineLinks`, `md`, `setLevel`,
`indexChildren` and `parentObject` and the partials `heading-indent` and
`index-indent`. The helpers of this package read the dmd options from
the template data (`options.data.root.options`), where dmd puts them for
all helpers. dmd does not document any of this as an interface for
plugins; a minor or patch release of dmd may change it. The peer
dependency `^7.1.1` promises every dmd 7.x nevertheless.

**Decision:** The dependency on these internals is a deliberate risk.
The peer dependency range stays `^7.1.1`. The render tests run with the
installed, latest dmd (`test`) and with the minimum version of the range
(`test_dmd`); CI and the release workflow run both. The installed dmd is
the latest because `check_outdated`, the first step of `test`, checks the
peer dependency as well and fails while the locked dmd is outdated
([docs/grunt.md](grunt.md#deviations)).

**Reason:** dmd has no index across files. The partials of this package
are derived from dmd's own index partials and need the same helpers;
copying them would duplicate dmd's link and anchor rules and let them
drift apart. A narrower range (`~7.1.1`) would need a release of this
package for every minor release of dmd, while the tests already show
whether a new dmd breaks the index.

**Consequences:** A new dmd can break the index. Once it is installed,
`test` renders with it and `test_dmd` still renders with the minimum
version. If one of them fails, the partials are fixed or the peer
dependency range is changed (a major change, see the README, section
"versioning"). CI runs on push, on pull requests and by hand, not on a
schedule: a new dmd reaches the users of `grunt-jsdoc2md` through the
range at once, while this repository notices it only at its next full CI
run (see
[The CI skips the tests if a change cannot affect them](#the-ci-skips-the-tests-if-a-change-cannot-affect-them)).
No release passes `test` before.

### Helpers take dmd's rules from dmd, not from copies

**Context:** The API index needs the page of an identifier in front of
the anchor dmd links it with. To find the identifier of an anchor, a
helper needs the anchor of every identifier. dmd builds anchors with its
helper `anchorName`, but exports only `index.js`, so a helper of this
package cannot require it. The helpers `linkPages` (#166) and `typeHref`
(#92) therefore repeated dmd's anchor rules and its lookup of a
namepath.

**Decision:** The block helper `indexLinks` (#191) renders its `{{else}}`
block, which must be `{{anchorName}}`, for every identifier of the
template data, and so gets each anchor from the dmd that renders. The
lookup of a namepath stays with dmd's `inlineLinks` and `link`;
`indexLinks` only puts the page in front of the anchors they give. The
partials use it in this form:

```handlebars
{{#indexLinks (inlineLinks description)}}{{{md this}}}{{else}}{{anchorName}}{{/indexLinks}}
```

Without the `{{else}}` block or in a subexpression, it throws an error
that refers to its README section. `linkPages` and `typeHref` are
deprecated.

**Reason:** A copy of a dmd rule can drift apart from dmd without any
test failing, as the unit tests follow the copy. Rendered by dmd, the
anchor is the one dmd gives, with the installed dmd and with the minimum
version in `test_dmd` alike. A review of all helpers dmd registers found
none that puts a page in front of a link.

**Consequences:** The template syntax is unusual: the `{{else}}` block
is no alternative output but the way the helper asks dmd for an anchor,
and `md` moves into the main block, as a block helper cannot be part of
a subexpression. The `{{else}}` block is rendered up to once per
identifier and call. Do not turn `indexLinks` back into a subexpression
helper with its own anchor rules.

### The partials are public interface without a file header

**Context:** A source file that offers a public interface says so in its
header (see ["Public" has two meanings](#public-has-two-meanings)). The
partials in `src/partials/` are Handlebars templates without a file
header, but users call them in their own templates, e.g. `{{>api}}` or
`{{>api-member-index}}`.

**Decision:** The partials are public interface. For them, the README,
section "versioning", takes the place of the header statement; it names
the partials, the helpers and the options of the public interface.

**Reason:** A comment in every partial would repeat the same sentence
many times, and the whitespace that a partial renders is part of the
expected output of the render tests.

### The CI skips the tests if a change cannot affect them

**Context:** `master` requires the check `test (24.x)` for every pull
request. A full run installs all dependencies, tests and builds, also for a
typo in `docs/`, and it runs again after the merge.

**Decision:** The job always runs, and its first step decides whether the
tests are needed. It skips them only if every changed file is Markdown that
no test reads (`docs/**/*.md`, and `*.md` in the root folder except
`README.md` and `THIRD-PARTY-NOTICES.md`), or if nothing but the version
changed in `package.json` and `package-lock.json`. In every other case, and
in doubt, all tests run.

**Reason:** Such a change cannot make a test fail, so a full run proves
nothing new. A filter by path in the trigger of the workflow is no
alternative: the workflow would not start, and the pull request would wait
for the required check forever.

**Consequences:** A successful run can end after a few seconds; its log says
`skip the tests: true`. `THIRD-PARTY-NOTICES.md` always leads to a full run,
because `src/test/package/90.01.package.spec.js` reads it in the installed
package. `README.md` always leads to a full run, because
`src/test/lib/90.04.readme.spec.js` compares its examples with their tested
copies, so that an example changed only there fails the run. An outdated
dependency, a new dmd included, is noticed only by the next full run. The
release workflow always runs all tests before it publishes.

<!-- addendum end -->

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue in the repository of this project.

[\[TOP\]](#design-decisions) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-30 18:35 -->
