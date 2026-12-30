# Changelog

[\[BOTTOM\]](#100---2021-07-28) • [\[AI\]](AI.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

This file records every change that affects users of the package, including changes to what its documentation says. Changes to files that only concern the repository, updates of devDependencies and pure revisions of the documentation (typos, style, rewording) are not recorded. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with the deviations listed in [docs/design-decisions.md](docs/design-decisions.md); versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased] - \<date\>

### Added

- No additions yet

### Changed

- No changes yet

### Deprecated

- No deprecations yet

### Removed

- No removals yet

### Fixed

- No fixes yet

### Security

- No security fixes yet

## [3.3.2] - \<date\>

### Changed

- `README.md`, `AI.md` and `CHANGELOG.md` no longer link to `AGENTS.md`, which
  is no longer part of the repository (#284)

## [3.3.1] - 2026-12-28

### Changed

- The README, section "versioning", states that a breaking change is
  announced as deprecated in a minor release before the major release that
  makes it, and that its issue carries the label `breaking` (#208)
- The README, section "versioning", classifies bug fixes that restore
  documented behavior but can make a run fail that succeeded by mistake
  before as a minor change (#243)

### Fixed

- The doc comment of `src/helpers/helpers.js` describes what the helpers
  do; it called them stateless utilities without rendering control or
  dmd logic (#202)

## [3.3.0] - 2026-12-22

### Added

- The block helper `indexLinks` puts the page of the target in front of
  the anchor links that dmd's `inlineLinks` creates and in front of the
  `url` of dmd's `{{#link}}`; it takes the anchors from dmd's helper
  `anchorName` (#191)

### Changed

- The partials of the `dl` and `table` layouts and the partial
  `api-linked-type-list` use `indexLinks` instead of `linkPages` and
  `typeHref`; the parameter `href` of the partial `api-link` is optional
  (#191)

### Deprecated

- The helpers `linkPages` and `typeHref`: use the block helper
  `indexLinks`; both will be removed in 4.0.0 at the earliest (#191)

## [3.2.0] - 2026-12-22

### Added

- `docs/grunt.md` states the tested platforms and why the CI has no
  Windows job (#138)
- The helper `linkPages` puts the page of the target in front of the
  anchor links that dmd's `inlineLinks` creates (#166)
- The API index lists global symbols (documented without `@module`)
  after the modules, in one section per kind as dmd's global index does,
  in the format of the option `api-module-index-format`. The new
  partials are `api-global-index`, `api-global-index-kinds`,
  `api-global-index-dl`, `api-global-index-grouped` and
  `api-global-index-table` (#168)
- The helper `select` returns the identifiers of a list that match a
  query, without ignored identifiers, private ones unless the dmd option
  `private` is set, and externals without description (#168)

### Changed

- `CHANGELOG.md` says that it records changes to what the documentation
  says (#136)
- `AI.md` follows the current template: it lists GitHub Copilot and Ollama
  among the AI tools and plugins used (#151)
- `FLOWCHART.md` shows all helpers and partials, among them the global
  index, and marks `equals` as deprecated (#176)
- The entry module `lib/index.js` is no longer minified and has no inline
  source map: it is readable and keeps the doc comments of
  `src/lib/index.js` (#160)

### Removed

- The parameter `caption` of the partial `api-link`, which its usage
  comment named but which never had an effect; the output is unchanged
  (#172)

### Fixed

- Inline links (`{@link}`) in the module descriptions of the `dl` and
  `table` layouts link to the page of their target instead of an anchor
  that does not exist in the API index (#166)
- Without modules, the API index has no empty section `Modules` (#168)
- The API index no longer lists ignored modules, and private ones only
  with the dmd option `private`; dmd does not document them, so their
  links had no target (#168)
- The helper `sort` puts elements whose property is `null` or
  `undefined` at the end, in their original order; before, they could
  end up anywhere and leave the other elements unsorted (#170)
- The structure of the API index is markdownlint-clean: the heading is
  `# API Index` instead of the closed `# API Index #`, every section
  heading has a blank line before it, and the index ends with a single
  newline. The list, emphasis and HTML format of dmd is unchanged (#174)
- The file headers of `Gruntfile.js` and the files in `.config/` take the
  copyright years from `LICENSE` (`2020 - 2026`), as #81 said of all file
  headers (#178)

## [3.1.1] - 2026-12-16

### Changed

- `CHANGELOG.md` says what it records and follows Keep a Changelog and
  Semantic Versioning; `[Unreleased]` lists all six change types (#102)
- The README explains what the index of dmd covers and what this
  package adds (#106)
- The notice for dmd moved from `LICENSE` to `THIRD-PARTY-NOTICES.md`,
  which the package ships; `LICENSE` holds only the MIT license of this
  package, so GitHub detects it again (#117)
- The homepage is `https://www.slashlib.org/dmd-grunt-jsdoc2md` (#119)

## [3.1.0] - 2026-12-13

### Added

- The helper `typeHref` and the partials `api-linked-type-list` and
  `api-link`, derived from dmd's `linked-type-list` and `link`, link a
  type in the API index to the page of its identifier (#92)

### Changed

- The release workflow publishes to npm with npm trusted publishing (#89)
- `docs/grunt.md` allows repeated subheadings (`Why`, `Consequences`)
  under different sections, as `CHANGELOG.md` does; the versioned
  Markdown files are markdownlint clean with the central configuration (#91)
- The partial `api-member-index`, which `api` does not call, stays part of
  the public interface; a render test covers it with a user template, in
  the grouped and the list format (#87)

### Fixed

- A type in the member index of the API index, such as the return type
  `module:alpha~Counter`, links to the page of its identifier
  (`lib/alpha.md#module_alpha..Counter`); before, it linked to an anchor
  that the index does not contain (#92)

## [3.0.0] - 2026-12-12

### Added

- Third-party notice in `LICENSE` (#33)
- `package-lock.json` is committed, so builds use the locked dependency tree (#35)
- `docs/grunt.md` describes the Grunt tasks and why the tests fail on
  outdated dependencies (#37)
- `docs/frameworks.md` lists the frameworks used to lint, test and build,
  and the runtime of the helpers and partials (#39)
- Contributing guidelines in `docs/contributing.md` (#41)
- `docs/obsidian.md` explains the Obsidian vault and its plugins; the
  plugin folders carry their license texts (#43)
- Integration test that renders the API index of example sources with
  jsdoc-to-markdown and dmd and compares it with the expected output;
  `jsdoc-to-markdown` is a new devDependency (#59)
- dmd is declared as peer dependency with the tested range `^7.1.1`; a
  precondition test checks the installed version (#69)
- `docs/grunt.md` describes the common build process of the Grunt
  packages of db-developer, which bundles the entry module with Rollup
  (#75, #79)
- Keyword `grunt` in `package.json`, so the npm search for the Grunt
  packages of db-developer finds this package (#79)

### Changed

- Updated the devDependencies `@babel/core` to ^8.1.7, `grunt-call-npm` to
  ^2.0.1, `grunt-check-outdated` to ^2.1.1 and `grunt-nyc-mocha` to ^2.0.2 (#31)
- Improved documentation, comments and configuration details (#33)
- Removed unused devDependencies (#33)
- Removed the `engineStrict` field from `package.json`, which npm ignores;
  `docs/grunt.md` describes the supported Node.js versions (#45)
- Removed the Grunt task `deploy`, which copied the tgz to a directory
  outside the repository; `all` now runs `test`, `build` and `dist` (#47)
- The release workflow publishes with an npm provenance statement (#49)
- `AGENTS.md` is no longer part of the npm package (#51)
- **Breaking:** the helper `sort` throws an error with context instead of
  logging it when a comparison fails, and a TypeError when `context` is no
  array or `options`, `options.fn` or `options.hash` is missing (#71)
- The module index partials use the dmd helper `equal` instead of `equals` (#72)
- The copyright in `LICENSE` covers 2020 - 2026; the file headers follow
  the header convention and take the years from `LICENSE` (#81)
- Removed the unused GitLab CI configuration (`.gitlab/`); the GitHub
  workflows install with `npm ci` (#83)
- Dependabot opens weekly version updates for the npm dependencies and the
  GitHub Actions (#85)

### Deprecated

- The helper `equals`: use the dmd helper `equal`, which does the same;
  `equals` will be removed in 4.0.0 at the earliest (#72, #77)

### Fixed

- The partials glob also matches partials in subfolders, so the package
  works from the source tree, not only from the build (#57)
- Index links to a documented class constructor include the path of the
  rendered Markdown file of its class (#60)
- The module index formats `dl` and `table` link to the rendered Markdown
  file of each module instead of a missing anchor in the index (#61)
- The option `member-index-format: list` renders the members of the
  grouped module index as a list; it had no effect before (#62)

## [2.0.1] - 2026-12-11

### Changed

- Removed the unused runtime dependency `jsdoc-to-markdown`; the caller brings it (#25)
- `FLOWCHART.md` in English; it describes the pipeline as the code works and has navigation lines (#26)

### Fixed

- The package description names `grunt-jsdoc2md` as host instead of the package itself (#24)

## [2.0.0] - 2026-12-11

### Added

- `AGENTS.md` with the rules for coding agents in this repository (#11)

### Changed

- Moved `.conf/` to `.config/` and removed the unused JSHint and legacy ESLint configurations (#1)
- Renamed `gruntfile.js` to `Gruntfile.js`; ESLint lints the whole code base as CommonJS (#2)
- Moved the tests from `src/test/any/` to `src/test/lib/` (#3)
- Raised the minimum Node.js version to 24 (breaking change) (#4)
- Updated the devDependencies, removed the unused `babel-loader`; `grunt test` starts with `check_outdated` (#4)
- CI and release workflows run on Node.js 24 with `npx grunt`; the release checks the version and publishes the packed tgz from `dist/`; moved `.gitlab-ci.yml` to `.gitlab/workflows/ci.yml` (#5)
- Text files are checked out with LF on every platform (#7)
- The package contains `AGENTS.md`, `AI.md` and `CHANGELOG.md` (#8)
- Every JavaScript file in `.config/` and `src/` and the Gruntfile has a file header that describes its purpose (#9)
- README: sections requirements and versioning, every claim checked against the code and `grunt-jsdoc2md`; navigation lines in README, CHANGELOG and AI; removed the dependencies badge; the Markdown files are markdownlint clean (#10)

## [1.1.2] - 2026-01-21

### Added

- Added a Mermaid-based pipeline diagram documenting the data flow from source files through jsdoc2md, dmd, helpers, and partials.
- Added comprehensive unit tests for `lib/helpers/helpers.js` using `mocha` and `expect.js`.
- Added unit tests for `lib/index.js` verifying export shape, configuration semantics, and absence of side effects.
- Added explicit test coverage for the error-handling path in `helpers.sort`, including mocked `console.log`.

### Changed

- Updated header comments across JavaScript modules, including relative file paths and role descriptions.
- Updated and semantically modernized `README.md` to accurately describe the package’s purpose and integration into the dmd render pipeline.
- Clarified and refined module-level JSDoc comments, especially for `lib/index.js`, to reflect its role as a pure entry module.
- Standardized documentation style and wording across source files for long-term maintainability.

### Fixed

- Fixed missing or unclear documentation around helper responsibilities and non-responsibilities.
- Fixed incomplete test coverage for `helpers.sort` by exercising its exception-handling branch.

## [1.1.1] - 2024-07-01

Changed some developer dependencies

## [1.1.0] - 2024-07-01

- Updated dependencies (versions) in package.json
- Dropped support for nodejs versions prior 18 see: <https://nodejs.org/en/about/releases/>
- Changed eslint config file to flat
- Added eslint settings for vscode (using older eslint version than grunt)
- Moved 'old' (conflicting) eslint config files for vscode to .conf/vscode

## [1.0.0] - 2021-07-28

Switched to a stable major release number. No breaking changes.

### Added

- Added CHANGELOG.md

### Changed

- Switched to "stable" version 1.x
- README.md set link CHANGELOG.md
- package.json set to <https://www.slashlib.org/?page_id=508>

### Updates

- updated various developer dependencies

[\[TOP\]](#changelog) • [\[AI\]](AI.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-17 21:44" } -->
