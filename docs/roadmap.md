# Roadmap

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

Where `dmd-grunt-jsdoc2md` is meant to go: the goal of its further
development, the current state, the planned releases, known limits and
collected ideas. Nothing here is a promise. There are no dates, the
content of a planned release can change, and an idea is not a decision.
Work is tracked as issues in the repository; released changes are listed
in [CHANGELOG.md](../CHANGELOG.md).

## Goal

An API index that makes the generated documentation as easy to navigate
as Markdown and its renderers (GitHub, npmjs) allow: one entry point that
shows the structure of the package (modules, their classes and members)
and links every element to its documentation. The navigation tree of
Javadoc is the model that guides the design. It is not a target to
reproduce, because Markdown has no frames and no fixed navigation.

## Current state

- The main partial `api` renders a heading, the module index and the
  global symbols, one section per kind, in one of three formats (option
  `api-module-index-format`):
  - grouped (default): the modules and global symbols with their
    members, grouped or as a list (option `member-index-format`)
  - `dl` and `table`: the modules and global symbols only, with their
    descriptions
- A section without entries is left out.
- Every element links to the Markdown file generated for its source file
  (`meta.href`). Types in signatures link to the page of the identifier
  they name (helper `indexLinks`).
- The partial `api-member-index` exists but is not called by `api`. It is
  public interface since 3.0.0 and has a render test of its own.

## Planned releases

The README, section [versioning](../README.md#versioning), defines what a
major, a minor and a patch release may change. Patch releases are not
planned: they follow when a bug is fixed.

| Version | Kind | Topic | State |
| --- | --- | --- | --- |
| 4.0.0 | major | Remove what is deprecated | announced |

<!-- volatile begin: legend of the marks; check it on every update, do not copy it unchanged -->

<!-- volatile end -->

### 4.0.0: remove what is deprecated

- **The helpers `equals`, `typeHref` and `linkPages` are removed.**
  `equals` is deprecated since 3.0.0, `typeHref` and `linkPages` are
  deprecated since 3.3.0. To prepare, use the dmd helper `equal`
  instead of `equals`, and the block helper `indexLinks` instead of
  `typeHref` and `linkPages`
  ([#240](https://github.com/db-developer/dmd-grunt-jsdoc2md/issues/240)).

## Known limits

- Markdown has no frames and no fixed navigation pane. The index is one
  document that the reader scrolls.
- GitHub and npmjs filter HTML: no scripts and no styles. Elements such
  as `<details>` and `<summary>` may be rendered differently or not at
  all.
- The index partials of dmd link only within the one document they
  render. Links across files are built by this package from `meta.href`.
- jsdoc-to-markdown creates constructor elements without `meta`; their
  links fall back to the parent class.
- The package works only with the data that dmd and jsdoc-to-markdown
  provide. It does not parse sources and does not write files; the
  generated pages per source file are rendered by `grunt-jsdoc2md`.

## Ideas and open questions

- A collapsible tree of modules and members with `<details>` and
  `<summary>`. To be tried on GitHub and npmjs first.
- Call `api-member-index` from the index, e.g. selected by an option.
- A link back from each generated page to the index. This would be part
  of `grunt-jsdoc2md`, not of this package.
- Design the index top-down: first the frame the reader navigates, then
  the building blocks it needs.

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue in the repository of this project.

[\[TOP\]](#roadmap) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-28 08:38 -->
