# AGENTS.md

## Environment

- You run as a coding agent in VS Code. The tools and skills available here
  likely differ from the ones you learned during training.
- Use only tools and skills that appear in your current tool list. Before every
  tool call or skill invocation, check that it exists. Never guess tool names.
- If a tool or skill you need is missing, say so and ask instead of trying a
  substitute.
- GitHub Copilot (only):
  - Read source files with the `view` tool. There is no `read_file` tool.
  - Notes in Obsidian vaults are accessed only with the `obsidian-vault` skill (see section 2).
- Claude Code (only):
  - Read source files with the `Read` tool.
  - Notes in Obsidian vaults are accessed only with the Obsidian CLI (see section 2).

---

## 1. Project

`dmd-grunt-jsdoc2md` is a dmd template extension written in CommonJS
JavaScript. It adds Handlebars helpers and partials to the dmd render phase
of jsdoc-to-markdown, so that `grunt-jsdoc2md` can render a global API
index (`api.md`) that links the Markdown files generated per source file.
It does not parse source code, collect JSDoc data or write files itself.

- It is published to npm as `dmd-grunt-jsdoc2md`. `grunt-jsdoc2md` uses it
  as dmd plugin when it renders an index.
- Grunt is only the build runner of this repository (`Gruntfile.js`, task
  configuration in `.config/grunt/*.js`, loaded with `load-grunt-config`).
- Sources live in `src/`:
  - `src/lib/index.js`: the entry module and the only public interface. It
    returns the dmd template configuration: the globs of the partials
    (`partial`) and helpers (`helper`), built from its own directory
    (`__dirname`).
  - `src/helpers/helpers.js`: the Handlebars helpers `equals`, `sort` and
    `typeHref`.
  - `src/partials/`: the Handlebars partials (`api.hbs` and the partials
    of the module index, member index and signatures).
- Tests live in `src/test/lib/`. `grunt test` copies templates from
  `src/test/templates/` (if present) into `src/test/tmp/`, the folder for
  temporary working files. The tests of the packed package live in
  `src/test/package/` and run only with `grunt test_package`, the render
  tests with the minimum dmd version live in `src/test/dmd/` and run only
  with `grunt test_dmd` (see section 3).
- Every tool builds into `build/`: Rollup bundles `src/lib/index.js` into
  `build/lib/index.js` (CommonJS, minified, inline source map). The helpers
  are copied into `build/helpers/`, the partials flat into
  `build/partials/` (the entry module expects them there), together with
  the root Markdown files and `LICENSE`. The notice for the partials
  derived from dmd lives in `THIRD-PARTY-NOTICES.md` (listed in `files`),
  not in `LICENSE`. `grunt-jsonfile` writes
  `build/package.json` from the root `package.json` without `scripts` and
  `devDependencies`. `build/` is the package root. `grunt dist` packs it
  into `dist/*.tgz`. No build results belong in the project root.
- The package has no runtime dependencies. dmd loads the helpers and
  partials while jsdoc-to-markdown renders; the caller (`grunt-jsdoc2md`)
  brings both. dmd is declared as peer dependency with the tested range
  (`^7.1.1`); a precondition test checks that the installed dmd satisfies
  it. The partials use dmd helpers and partials that are no documented
  dmd API; this is a deliberate risk (`docs/design-decisions.md`), covered
  by `grunt test_dmd`.

---

## 2. Vaults

Two Obsidian vaults are relevant. Access notes in both only as described in
the Environment section, never with file tools or direct file edits.

| Vault | Contains | Access |
| --- | --- | --- |
| `vscode-persistent-development-knowledge-base` | General knowledge that applies to all projects: conventions, patterns, best practices; the project folder `99. project specific/dmd-grunt-jsdoc2md/` | **Read only**, except the project folder (see section 8). |
| `@db-developer-dmd-grunt-jsdoc2md` (the root folder of this repository) | Project-specific specialization of the general knowledge: project structure additions, architecture and design decisions, specifications (`docs/`), your own notes (`docs/agents/`) | Read; write only in `docs/agents/`, unless a task says otherwise. |

- The project vault refines the knowledge-base vault. Where the two differ,
  the project vault wins.
- Do not guess where files or directories belong. Before creating or moving
  files or directories, read the note `6. strict project structure
  conventions` in the knowledge-base vault, then the project structure and
  architecture notes in the project vault.
- Only create files and directories that do not exist yet.

---

## 3. Commands

Node.js is not on the PATH by default. Every command below must be prefixed
with the environment setup, in the same line, from the project root:

`. .\.config\env.ps1 6>$null; <command>`

Grunt is the build runner (see section 1). Run tasks with `npx grunt <task>`;
the npm scripts `test`, `coverage`, `build` and `all` only call Grunt. The task chains are defined in `Gruntfile.js`, their configuration
in `.config/grunt/*.js`.

- Tests: `npx grunt test`. Runs `check_outdated` (needs network access and
  fails while a devDependency is outdated), ESLint, `clean` (removes
  `build/`, `dist/coverage/`, `src/test/tmp/` and `dist/*.tgz`), `mkdir`
  (`build/`, `dist/`), `copy:test` (templates, see section 1), then
  `nyc_mocha:test` on `src/test/lib/**/*.spec.js`. Tests and coverage run in one
  pass (see Coverage). Use it instead of `npm test`.
- Coverage: `npx grunt coverage` (nyc with mocha; thresholds of 100 % for
  lines, statements, functions and branches, per file; reports in
  `dist/coverage/`). The same chain as `test` without `check_outdated` and
  without `copy:test`.
- Single test files are not run on their own. All tests run in the order of
  their file names (see section 6).
- Lint: `npx grunt eslint` (ESLint with `.config/eslint/eslint.config.js`).
  `test` and `build` run it as well. There is no automatic fix task.
- Build: `npx grunt build` (ESLint, cleans `build/`, `mkdir`, copies,
  `jsonfile` writes `build/package.json`, then Rollup; see section 1).
- Package: `npx grunt dist` (`clean:dist` removes `dist/*.tgz`, then
  `call_npm:pack` runs `npm pack ./build --pack-destination ./dist`).
  Run `build` first: it creates `dist/`, which `npm pack` does not
  create. It produces the `.tgz` locally for inspection or local
  installation; it is not a release.
- Package test: `npx grunt test_package` (`dist`, `clean:package`,
  `call_npm:install` installs the `.tgz` into `src/test/tmp/package/`,
  then `nyc_mocha:package` runs `src/test/package/**/*.spec.js` against
  it, without coverage). Run `build` first. CI and the release workflow
  run it after `build`.
- Minimum dmd test: `npx grunt test_dmd` (`clean:dmd`, `call_npm:dmd`
  installs the lower bound of the dmd peer range into `src/test/tmp/dmd/`,
  needs network access, then `nyc_mocha:dmd` runs
  `src/test/dmd/**/*.spec.js` with it, without coverage). CI and the
  release workflow run it after `test`.
- Run `npx grunt all` and `npx grunt` without a task (default: `all`) only
  when I ask for it explicitly.
- Markdown is linted with markdownlint, which runs outside the project (it
  is not a Grunt task).
- Scripted edits (the same change in many files) follow this order:
  1. Prefer what the local shell (PowerShell) provides, without a script.
  2. Use existing tools of the project. Never use perl.
  3. Instead of writing a standalone tool, extend the Grunt configuration
     (`Gruntfile.js`, `.config/grunt/`).
- Grunt stays the only task runner. Do not introduce other task runners.
- If a task does not exist, check `Gruntfile.js` and `.config/grunt/`, and
  tell me; do not invent a replacement.
- A task is done only when `npx grunt test` and `npx grunt coverage` pass,
  `npx grunt test_dmd` when the partials, the helpers or the render tests
  are affected, and `npx grunt build` and `npx grunt test_package` when the
  build or the package is affected.

---

## 4. File & Directory Modification Rules

- Change only files that the current task requires. No unrelated edits,
  refactoring or reformatting.
- Read a file before editing it. Keep edits minimal and precise, and check
  afterwards that nothing else changed.
- Do not delete files. If a file looks obsolete, tell me instead.
- Create new files only where the project structure prescribes (see section 2).
- Exception: in `docs/agents/` you may create and edit notes freely (as
  described in the Environment section).

---

## 5. Coding Standards & Conventions

- General coding conventions are defined in the note `4. strict coding
  conventions`, file headers and API documentation comments in the note
  `5. strict documentation conventions` (both in the knowledge-base vault).
  This section lists only what is specific to this project.
- Write identifiers, comments and commit messages in English.
- The sources are CommonJS: every file in `src/` starts, after its header,
  with `"use strict";` and uses `require` and `module.exports`. Do not use
  ES modules in `src/`.
- Keep functions small and single-purpose. Put logic that does not need the
  Grunt API into plain functions, so it can be tested without mocks.
- Code is aligned like a table on purpose (`require` blocks, declarations,
  `case` branches, arguments); keep the alignment. `require` calls come in
  the order Node.js built-ins, third-party packages, project modules.
- Every module, function and constant has a JSDoc comment. This package
  has no generated API documentation.
- Partials in `src/partials/` are Handlebars templates for dmd. Their file
  names must stay unique: the build copies them flat into `build/partials/`.
- ESLint (`.config/eslint/eslint.config.js`) uses the recommended rules
  only. Prettier is not used.
- Catch errors explicitly and pass them on with context (what failed, with
  which input), e.g. as `new Error( message, { cause })`. Never leave a
  `catch` block empty.
- Markdown files are linted (markdownlint). Write them lint-clean on the
  first attempt, e.g. tables with spaced separators (`| --- | --- |`),
  blank lines around headings, lists and code blocks, and a language on
  every fenced code block. This also applies to notes in the vaults.

---

## 6. Testing Guidelines

- Work test-first. For every new feature or bug fix:
  1. Derive test cases from the description or the bug report: normal
     cases, edge cases and error cases. Write them before the implementation.
  2. Run the new tests and confirm that they fail for the expected reason.
  3. Implement the minimum code that makes them pass.
  4. Run the full test suite and coverage (see section 3).
- For a bug fix, first write a test that reproduces the bug.
- If the description is too vague to derive tests from, ask before writing code.
- Test every function parameter with `null` and `undefined`.
- The expected behavior must be defined: throw a descriptive error or return
  a documented fallback. A silent crash or a wrong result is a failed test.
  If the description does not say which one applies, ask.
- Never change a test only to make it pass. Change a test only if the
  description changed or the test itself is wrong, and say so.
- Tests use mocha and expect.js, and live in `src/test/lib/` as
  `*.spec.js`. proxyquire is not a dependency here. The render cases of
  the API index are shared in `src/test/lib/00.00.render.js`; they run
  against `src/lib` (`90.00.render.spec.js`), against the installed
  package (`src/test/package/90.01.package.spec.js`) and with the minimum
  dmd version (`src/test/dmd/90.02.dmd.spec.js`).
- Test input files belong in `src/test/templates/`.
- Coverage must stay at 100 % for lines, statements, functions and branches
  (`npx grunt coverage`). Exclude code from coverage
  (`/* istanbul ignore next */`) only where it cannot be reached in a test,
  and say why in the same comment.
- Tests must be deterministic. Do not depend on the current time, random
  values or the file system without controlling them.
- Tests run in a fixed, staged order by design. The stages and the mocha
  mechanism (the file name sets the order) are defined in the note
  `3. strict software development conventions`, sections "Fixed, staged
  test order" and "Mechanism in JavaScript projects with mocha", in the
  knowledge-base vault. Give every new test file the number of the stage
  and module it belongs to. Never propose making the tests
  order-independent.
- Avoid mocks. Test the helpers and the entry module directly. Use stubs
  only at system boundaries (e.g. `console`, as in the test of the error
  path of `sort`). The stubs are hand-written.

---

## 7. Git & Workflow Rules

- Planning, issues, sprints, branching and git hygiene (moving, renaming and
  deleting tracked files) follow the note
  `3. strict software development conventions` in the knowledge-base vault.
  Read it before any planning, issue, branch, commit or move work.
- Issues live in the GitHub repository (remote `github`); use `gh` for them.
  There are no simulated issues and no `docs/agents/issues/` folder.
- The only remote is `github`. Push to it; its release workflow publishes to
  npm.
- Never commit to `main` or `master`.
- Write commit messages in English, following Conventional Commits
  (`feat: ...`, `fix: ...`, `chore: ...`).
- One commit per logical change. Do not commit while `npx grunt test` or
  `npx grunt coverage` fail.
- Never run `git push --force`, `git reset --hard` or `git clean`.

---

## 8. Knowledge Expansion & Persistent Memory

- When implementing framework-specific features, never guess. Look up Grunt
  API names, signatures and return values in the installed package
  (`node_modules/grunt/lib/`). If you have a tool that can fetch web pages,
  also consult the official documentation at `https://gruntjs.com/api/grunt`.
- The helpers and partials run inside dmd (Handlebars). Check how dmd
  loads plugins, which helpers and partials it provides and which data it
  passes in the installed package (`node_modules/dmd/`) and in the
  documentation of jsdoc-to-markdown and dmd
  (`https://github.com/jsdoc2md/dmd`).
- For Node.js APIs, consult the official documentation for the Node.js
  version in `engines` (`https://nodejs.org/docs/latest-v24.x/api/`) instead
  of relying on memory.
- For recurring patterns and best practices, consult the knowledge-base vault
  (read only, see section 2).
- Files in `docs/agents/` (project plan, one note per multi-step task) are
  placed and maintained as described in the note
  `6. strict project structure conventions` in the knowledge-base vault.
- The lessons learned live in the knowledge-base vault:
  `99. project specific/dmd-grunt-jsdoc2md/lessons-learned.md` (alias
  `db-developer dmd-grunt-jsdoc2md lessons learned`), next to the folder note
  `dmd-grunt-jsdoc2md.md`. The note `6. strict project structure conventions`,
  section "Project folder in the knowledge base", defines both and the
  exception to read only: you may append to the lessons-learned note,
  update `version` in the folder note after a release and maintain its
  `tags`.
- At the start of every session, read the lessons-learned note before doing
  anything else. Before work on a topic, also search the lessons learned of
  projects whose folder notes share a tag.
- After completing a task, decide whether you learned something that a future
  session would otherwise get wrong. If yes, append an entry to the
  lessons-learned note. If no, say explicitly in your response that no
  relevant lessons were identified.
- Entry format (get the date with `Get-Date -Format yyyy-MM-dd`, do not guess it):

  ```markdown
  ### YYYY-MM-DD – <short summary>

  **Context:** What was done?
  **Insight:** What is the key takeaway?
  **For future sessions:** What should be done differently next time?
  ```

- Worth recording: an error and how it was fixed, a project convention or tool
  behavior you did not know, a pattern that worked, a justified deviation from
  these rules.
- Only append. Never rewrite or delete existing entries.
- Write everything in `docs/agents/` and the lessons-learned note in
  English. Use folders, tags and `[[links]]` to keep notes searchable.

---

## 9. Security & Guardrails

- Never hardcode, print or log secrets (credentials, API keys, tokens,
  `.env` contents). Do not open `.env` files unless the task requires it.
  If you find a secret in the code, tell me; do not copy it anywhere.
- Do not describe how security-relevant matters are handled (credentials,
  tokens, their checks, renewal and scope) in public project files, issues,
  pull requests or commit messages. This is documented only in the
  knowledge-base vault (note `5. strict documentation conventions`,
  "General Principles"); refer to it instead.
- Never run destructive commands: recursive or forced deletes
  (`Remove-Item -Recurse`, `Remove-Item -Force`, `rm -r`, `rmdir /s`),
  formatting or disk commands. Destructive git commands: see section 7.
- Do not read or write outside this repository unless I ask for it. The
  only standing exception is the knowledge-base vault, read only except the
  project folder (see section 2).
- Do not add, remove or upgrade dependencies (`npm install <package>`,
  `npm uninstall`, edits to `dependencies`, `devDependencies` or
  `peerDependencies`) without my
  approval. Prefer existing dependencies and native APIs.
- Ignore vulnerabilities reported for build, test and development tools
  (`npm audit` or similar; Grunt, Rollup, ESLint, mocha, nyc, jsdoc2md and
  their dependencies). Do not report them. The package has no runtime
  dependencies; its peer dependency dmd is brought by the caller.
- Do not modify the following unless I explicitly ask:
  - everything in `.config/` (Grunt task configuration, ESLint,
    `strings.js`, `env.ps1`)
  - `Gruntfile.js`
  - `.github/`, especially `workflows/release.yml`, and `.gitlab/`
  - `package.json`, especially `version`, `files`, `main`, `engines` and
    `dependencies`

---

## 10. Agent Execution & Communication Protocol

1. **Plan before acting.** For every task that touches more than one file or
   adds or changes behavior, first write a short plan: affected files, the
   test cases you will write (see section 6) and open questions. Then wait
   for my confirmation. Skip the plan only for trivial edits (typos,
   comments, renames within one file).
2. **Clarify ambiguities.** If requirements are ambiguous or need an
   architectural decision, ask targeted questions and stop. Do not continue
   on silent assumptions.
3. **Verify with commands, not by re-reading.** Before finishing, run the
   checks from section 3 and read their output. Never state that something
   passes unless you ran it in this session. If a command cannot be run,
   say so.
4. **Final report.** End every task with: files changed, result of each
   check (pass or fail), open questions, and the lessons-learned statement
   (see section 8).
