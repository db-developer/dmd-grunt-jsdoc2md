# dmd-grunt-jsdoc2md pipeline

[\[BOTTOM\]](#notes) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

```mermaid
flowchart TD
    A["Source files (src/**/*.js)"] -->|"grunt-jsdoc2md: JSDoc data per file"| B["Markdown per source file"]
    B -->|"grunt-jsdoc2md: JSDoc data of all rendered files"| C["jsdoc-to-markdown / dmd<br/>template {{>api}}"]
    P["dmd-grunt-jsdoc2md<br/>helpers and partials"] -->|"loaded as dmd plugin"| C
    C --> D["Global API index (api.md)"]

    subgraph "Helpers"
        H1[equals]
        H2[sort]
    end
    subgraph "Partials"
        P0[api.hbs]
        P1[api-module-index*.hbs]
        P2[api-member-index*.hbs]
        P3[api-sig-link*.hbs]
    end

    P --> H1
    P --> H2
    P --> P0
    P --> P1
    P --> P2
    P --> P3
```

## Steps

1. Source files
   - The JavaScript sources that `grunt-jsdoc2md` documents, e.g.
     `src/**/*.js`.
2. `grunt-jsdoc2md`
   - Reads the JSDoc data of every source file and renders one Markdown
     file per source file (directory mode).
   - Collects the JSDoc data of all rendered files and renders the index
     with the template `{{>api}}`, unless its option `index` is `false`.
3. `dmd-grunt-jsdoc2md`
   - `grunt-jsdoc2md` passes it to dmd as plugin on every run.
   - Its entry module returns the globs of the partials (`partials/**/*.hbs`)
     and helpers (`helpers/*.js`); dmd loads them before rendering.
   - It does not read, collect or write anything itself.
4. Helpers
   - `equals`: compares two values in templates.
   - `sort`: sorts an array by the property named in `by` and renders the
     block with the sorted array; without `by`, with the array as is.
5. Partials
   - `api`: the main partial of the index.
   - `api-module-index-*`: module index layouts (`dl`, `table`, grouped),
     selected with the option `api-module-index-format`.
   - `api-member-index-*`: member index layouts (list, grouped), selected
     with the option `member-index-format`.
   - `api-sig-link*`: member signatures that link to the member in the
     Markdown file generated for its source file.
6. Output
   - `api.md`, the global API index that links all Markdown files
     generated per source file.

## notes

- The flowchart is a Mermaid diagram. GitHub, Obsidian and VS Code render
  it.
- Helpers and partials are shown as subgraphs of the plugin.

[\[TOP\]](#dmd-grunt-jsdoc2md-pipeline) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)
