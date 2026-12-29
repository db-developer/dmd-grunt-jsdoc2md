# Grunt tasks

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

This guide describes how to test and build `dmd-grunt-jsdoc2md` from its
sources. It assumes that you are familiar with [git](https://git-scm.com/),
[npm](https://www.npmjs.com/) and [Grunt](https://gruntjs.com/).

## Getting started

1. Fork or clone the repository
   <https://github.com/db-developer/dmd-grunt-jsdoc2md>.
2. Open a shell in the project root.
3. Make sure that a Node.js version that satisfies `engines.node` in
   `package.json` is on the `PATH`.
4. Run `npm install`. It installs the versions locked in
   `package-lock.json`.

Grunt is a devDependency of this project. Run its tasks with
`npx grunt <task>`. The npm scripts `test`, `build` and `all` call the
Grunt tasks of the same name.

## Tasks

| Task | Steps | Result |
| --- | --- | --- |
| `test` | `check_outdated`, `eslint`, `clean:test`, `mkdir`, `copy:test`, `nyc_mocha:test` | Fails on an outdated dependency, a lint error, a failing test or a coverage below 100 %; coverage report in `dist/coverage/` |
| `build` | `eslint`, `clean:build`, `mkdir`, `copy:build`, `jsonfile`, `rollup_build` | Package root `build/`: bundled entry module, helpers, partials, documents and a `package.json` without `scripts` and `devDependencies` |
| `dist` | `clean:dist`, `call_npm:pack` | `dist/dmd-grunt-jsdoc2md-<version>.tgz`; run `build` first |
| `test_package` | `dist`, `clean:package`, `call_npm:install`, `nyc_mocha:package` | Installs the tgz into `src/test/tmp/package/` and runs the tests in `src/test/package/` against it; run `build` first |
| `test_dmd` | `clean:dmd`, `call_npm:dmd`, `nyc_mocha:dmd` | Installs the minimum dmd version of the peer dependency range into `src/test/tmp/dmd/` (needs network access) and runs the tests in `src/test/dmd/` with it |
| `all` | `test`, `test_dmd`, `build`, `test_package` | Everything above; also the default task (`npx grunt`) |

## One test run with lint and coverage

`npx grunt test` is the only test run. It lints the sources, runs the
tests and measures their coverage in one run. There is no task that runs
the tests without lint or without coverage.

### Why

A test run shows whether a change is done. A change is not done while the
code has lint errors, while a part of it is not covered by a test, or
while a dependency is outdated (see
[Tests fail on outdated dependencies](#tests-fail-on-outdated-dependencies)).
A run that leaves out one of these checks can pass where `npx grunt test`
fails, and a separate coverage run would only execute the same tests a
second time.

### Consequences

- An outdated dependency is updated first, not bypassed with a shorter run.
- `npx grunt eslint` lints the sources on its own, as a quick check while
  you work. It does not replace `npx grunt test`.

## Tests fail on outdated dependencies

`npx grunt test` starts with `check_outdated`. It fails as soon as a single
dependency is behind its latest version, before any test runs. This is
intended.

### Why

A test run must fail for every reason that makes a release questionable,
not only for defects in the code. External reasons count as well:

- building with an outdated tool (e.g. Rollup, ESLint, mocha)
- depending on an outdated library

A failing test reports this early, in the pull request, and not after a
version was built with outdated tools. The release workflow runs
`npx grunt test` as well, so no version is published while a dependency is
outdated.

### Consequences

- CI can fail without a change to the code, when a dependency publishes a
  new version.
- `package-lock.json` is committed, so `npm install` installs the locked
  versions. A new patch or minor release of a devDependency is enough to
  make `check_outdated` fail until the lockfile is updated.

### How to resolve it

1. Run `npx grunt check_outdated`. It lists the outdated packages with
   their current, wanted and latest versions.
2. Open an issue and a branch for the update.
3. Update every listed package with `npm install <package>@latest --save-dev`.
   This changes `package.json` and `package-lock.json`. Read the changelog
   of a package before you update it to a new major version.
4. Run `npx grunt test` and `npx grunt build`, and fix what the new
   versions break.
5. Commit `package.json` and `package-lock.json` together and merge the pull
   request. Updates of devDependencies are not recorded in `CHANGELOG.md`;
   updates of runtime dependencies are.

### When the latest version cannot be used

If the latest version of a package is broken or incompatible and cannot be
adopted yet, exclude the package temporarily in
`.config/grunt/check_outdated.js`:

```js
checkoutdated: {
  ignore: {
    packages: [ "<package>" ]     // temporary, see issue #<number>
  },
  columns:    [ "name", "current", "wanted", "latest" ]
}
```

- Name the issue that tracks the problem in the comment.
- Remove the entry as soon as a usable version is available.
- Do not use `ignore.devdependencies`: it turns the check off for all
  devDependencies at once.

## The build bundles the entry module with Rollup

`npx grunt build` bundles the entry module `src/lib/index.js` with Rollup
into `build/lib/index.js` (CommonJS). The helpers and partials are copied
unchanged.

### Why

All Grunt packages of db-developer are built and packed by the same
process:

1. `eslint` lints the sources.
2. `clean` and `mkdir` prepare an empty `build/`.
3. `copy` copies the files of the package into `build/`.
4. A `package.json` without `scripts` and `devDependencies` is written
   into `build/`.
5. Rollup bundles the entry module `lib/index.js` (CommonJS).
6. `dist` packs `build/` with `npm pack`.

The process is kept simple and general; a package deviates from it only
for a reason.

npm lists the packages:
[Grunt packages of db-developer](https://www.npmjs.com/search?q=keywords%3Agrunt%20maintainer%3Adb-developer).

### Deviations

- `test_package` tests the packed package. The helpers and partials are
  no Node.js modules: dmd finds them only through the globs of the entry
  module, so the tests check in the installed tgz, not only in `src/`,
  that they find each other. CI and the release workflow run it after
  `build`; the release publishes the tested tgz. The CI skips all tests if
  a change cannot affect them (see
  [design decisions](design-decisions.md#the-ci-skips-the-tests-if-a-change-cannot-affect-them)).
- `test_dmd` renders the API index with the minimum dmd version of the
  peer dependency range. `test` renders with the installed dmd; once a
  newer dmd is installed, `test` alone no longer tests the lower bound.
  CI and the release workflow run it after `test`. Why
  the lower bound needs its own test:
  [design decisions](design-decisions.md#the-partials-use-internals-of-dmd).
- `check_outdated` also checks the peer dependency dmd: npm installs it
  from the range in `peerDependencies`, and `package-lock.json` locks its
  version. A new dmd makes `test` fail until the lockfile is updated, so
  `test` renders with the latest dmd. Update it with `npm update dmd`, not
  with `npm install dmd@latest --save-dev` (step 3 of
  [How to resolve it](#how-to-resolve-it)), which would turn the peer
  dependency into a devDependency: `npm update` raises the locked version
  within the range and leaves `peerDependencies` unchanged. A dmd outside
  the range (a new major version) needs a decision about the range, see
  the [design decisions](design-decisions.md#the-partials-use-internals-of-dmd).

### Consequences

- The published entry module is one file that holds all modules of
  `src/lib/`, readable and with their doc comments. The module structure
  is found in `src/lib/` of the repository.
- Rollup and its plugins are devDependencies, and `check_outdated` checks
  them like every other tool.

## Tested platforms

The package is developed on Windows, and `npx grunt test` passes there
before every commit that changes code. The CI runs the tests again on
Linux. It has no Windows job, because such a change reaches the repository
only after its tests passed on Windows. Other platforms are not tested.

The CI runs the tests of the packed package (`npx grunt test_package`) before
the merge. They run on Windows only to find the cause of a failure in the CI,
or if a change concerns Windows in particular. An error that shows only in the
packed package and only on Windows can therefore be found later.

## System-neutral paths

The tests run on Windows and on Linux (see
[Tested platforms](#tested-platforms)). Paths are therefore kept
system-neutral:

- File system paths that come from outside (task options, the current
  working directory, Grunt) are built with `path.join` or `path.resolve`,
  never with a hand-written separator.
- Paths that the plugin or its build composes from fixed relative segments,
  and that may become part of a glob pattern, are built with
  `path.posix.join`, for example the directories in `Gruntfile.js`.
- Glob patterns and paths in generated output (Markdown links, the API
  index) always use `/`.
- Code that splits input paths accepts `/` and `\`, and its tests cover
  both forms.

Why `path.posix.join`: `path.join` joins with the separator of the platform
it runs on, whatever separators it gets. On Windows,
`path.join("src", "tasks") + "/*.js"` becomes `src\tasks/*.js`, on Linux
`src/tasks/*.js`. In a glob pattern, `\` does not separate directories but
escapes the next character. Grunt still matches such a pattern, because its
glob library turns every `\` into `/` on Windows; newer glob libraries do
not, and the CI on Linux never sees the difference. `path.posix.join`
always joins with `/`, which Node.js accepts in file system paths on every
platform, so the result works as a path and as the start of a glob pattern.
It does not understand Windows paths with drive letters or backslashes, so
it is used only for segments the project defines itself.

## Supported Node.js versions

`engines.node` in `package.json` sets the minimum Node.js version. It
follows two rules:

- It matches the minimum of `grunt-jsdoc2md`, the only caller of this
  plugin. A lower minimum would not reach any additional user.
- It promises only what is tested. CI runs the tests on the Node.js
  versions of its matrix, and the minimum does not go below them.

Newer Node.js versions are allowed, but not tested by the CI: for packages
of this size, maintaining further versions costs
[one developer](design-decisions.md#one-developer-many-projects) more than
it brings.

As with outdated dependencies, the project does not build on outdated
tools: when a Node.js version reaches its end of life, the minimum may
be raised.

npm only warns when your Node.js version does not satisfy `engines.node`.
Set `engine-strict=true` in your npm configuration to turn the warning
into an error.

## Feedback

Do you feel this guide is missing essential information? Found a typo?
Please file an issue on
[GitHub](https://github.com/db-developer/dmd-grunt-jsdoc2md/issues).

[\[TOP\]](#grunt-tasks) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-21 18:10" } -->
