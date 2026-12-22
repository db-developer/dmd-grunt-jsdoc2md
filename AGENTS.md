# AGENTS.md

This file contains only what is specific to this project. It extends the base
rules for projects in the `AGENTS.md` of the developer's workspace, which
apply to all Grunt projects; topics are matched by the name of their heading.

- **Working for the project owner:** if the base rules are not in your
  context, stop and say so before you change anything.
- **Contributing from outside:** you do not need the base rules. This file and
  [docs/contributing.md](docs/contributing.md) are sufficient.

## Project

`dmd-grunt-jsdoc2md` is a dmd template extension written in CommonJS
JavaScript. It adds Handlebars helpers and partials to the dmd render phase
of jsdoc-to-markdown, so that `grunt-jsdoc2md` can render a global API
index (`api.md`) that links the Markdown files generated per source file.
It does not parse source code, collect JSDoc data or write files itself.

- It is published to npm as `dmd-grunt-jsdoc2md`. `grunt-jsdoc2md` uses it
  as dmd plugin when it renders an index.
- Instead of the base rule: this package is no Grunt plugin. Grunt is only
  the build runner of this repository.
- Sources live in `src/`:
  - `src/lib/index.js`: the entry module. It
    returns the dmd template configuration: the globs of the partials
    (`partial`) and helpers (`helper`), built from its own directory
    (`__dirname`).
  - `src/helpers/helpers.js`: the Handlebars helpers `sort`, `select`
    and `indexLinks`, and the deprecated helpers `equals`, `typeHref`
    and `linkPages`. `indexLinks` takes anchors from dmd through its
    `{{else}}` block; do not copy rules of dmd into a helper
    (`docs/design-decisions.md`).
  - `src/partials/`: the Handlebars partials (`api.hbs` and the partials
    of the module index, global index, member index and signatures).
- The public interface is defined in `README.md`, section "versioning":
  the entry module, the helpers and partials and the options. Classify
  every change to them by the rules of that section.
- Tests live in `src/test/lib/`. The tests of the packed package live in
  `src/test/package/` and run only with `grunt test_package`, the render
  tests with the minimum dmd version live in `src/test/dmd/` and run only
  with `grunt test_dmd` (see "Commands").
- Rollup bundles `src/lib/index.js` into `build/lib/index.js` (CommonJS).
  The helpers are copied into `build/helpers/`, the partials flat into
  `build/partials/` (the entry module expects them there), together with
  the root Markdown files and `LICENSE`. The notice for the partials derived from dmd lives in
  `THIRD-PARTY-NOTICES.md` (listed in `files`), not in `LICENSE`.
  `grunt-jsonfile` writes `build/package.json` from the root `package.json`
  without `scripts` and `devDependencies`.
- The package has no runtime dependencies. dmd loads the helpers and
  partials while jsdoc-to-markdown renders; the caller (`grunt-jsdoc2md`)
  brings both. dmd is declared as peer dependency with the tested range
  (`^7.1.1`); a precondition test checks that the installed dmd satisfies
  it. The partials use dmd helpers and partials that are no documented
  dmd API; this is a deliberate risk (`docs/design-decisions.md`), covered
  by `grunt test_dmd`.
- The root folder of this repository is an Obsidian vault (see
  [docs/obsidian.md](docs/obsidian.md)). Move and rename its notes through
  Obsidian, so that links stay intact.

## Commands

Node.js 24 or later is required.

- `npx grunt test`: `check_outdated`, ESLint, `clean` (removes `build/`,
  `dist/coverage/`, `src/test/tmp/` and `dist/*.tgz`), `mkdir` (`build/`,
  `dist/`), `copy:test`, then `nyc_mocha:test` on
  `src/test/lib/**/*.spec.js`. Tests and coverage run in one pass.
- `npx grunt coverage`: the same chain without `check_outdated`. The
  thresholds apply per file.
- `npx grunt build`: ESLint, cleans `build/`, `mkdir`, copies, `jsonfile`
  writes `build/package.json`, then `call_rollup:build` runs Rollup with
  `.config/rollup/rollup.config.js`.
- `npx grunt dist`: `clean:dist` removes `dist/*.tgz`, then `call_npm:pack`
  runs `npm pack ./build --pack-destination ./dist`. Run `build` first: it
  creates `dist/`, which `npm pack` does not create.
- `npx grunt test_package`: `dist`, `clean:package`, `call_npm:install`
  installs the `.tgz` into `src/test/tmp/package/`, then `nyc_mocha:package`
  runs `src/test/package/**/*.spec.js` against it, without coverage. Run
  `build` first. CI and the release workflow run it after `build`.
- `npx grunt test_dmd`: `clean:dmd`, `call_npm:dmd` installs the lower bound
  of the dmd peer range into `src/test/tmp/dmd/` (needs network access),
  then `nyc_mocha:dmd` runs `src/test/dmd/**/*.spec.js` with it, without
  coverage. CI and the release workflow run it after `test`.
- Instead of the base rule: there is no `npx grunt docs`.
- A task is done only when, in addition, `npx grunt test_dmd` passes if the
  partials, the helpers or the render tests are affected, and
  `npx grunt test_package` if the build or the package is affected.

## Coding Standards & Conventions

- Instead of the base rule: this package has no generated API
  documentation. Every module, function and constant still has a JSDoc
  comment.
- Partials in `src/partials/` are Handlebars templates for dmd. Their file
  names must stay unique: the build copies them flat into
  `build/partials/`.

## Testing Guidelines

- The render cases of the API index are shared in
  `src/test/lib/00.00.render.js`; they run against `src/lib`
  (`90.00.render.spec.js`), against the installed package
  (`src/test/package/90.01.package.spec.js`) and with the minimum dmd
  version (`src/test/dmd/90.02.dmd.spec.js`).
- Test the helpers and the entry module directly. They have no system
  boundary that needs a stub.

## Knowledge Expansion & Persistent Memory

- The helpers and partials run inside dmd (Handlebars). Check how dmd loads
  plugins, which helpers and partials it provides and which data it passes
  in the installed package (`node_modules/dmd/`) and in the documentation of
  jsdoc-to-markdown and dmd (`https://github.com/jsdoc2md/dmd`).

## Security & Guardrails

The first three rules repeat base rules on purpose: they apply even if the
base rules are missing.

- Never hardcode, print or log secrets (credentials, API keys, tokens,
  `.env` contents).
- Never run destructive commands (recursive or forced deletes, formatting or
  disk commands), `git push --force`, `git reset --hard` or `git clean`.
- Never commit to `main` or `master`.
- The package has no runtime dependencies; its peer dependency dmd is
  brought by the caller. Report vulnerabilities only if a runtime
  dependency is added.
