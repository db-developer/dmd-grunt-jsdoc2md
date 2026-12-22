# dmd-grunt-jsdoc2md pipeline

[\[BOTTOM\]](#notes) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

```mermaid
flowchart TD
    A["Source files (src/**/*.js)"] -->|"grunt-jsdoc2md: JSDoc data per file"| B["Markdown per source file"]
    B -->|"grunt-jsdoc2md: JSDoc data of all rendered files"| C["jsdoc-to-markdown / dmd<br/>template {{>api}}"]
    P["dmd-grunt-jsdoc2md<br/>helpers and partials"] -->|"loaded as dmd plugin"| C
    C --> D["Global API index (api.md)"]

    subgraph "Helpers"
        H1["equals (deprecated)"]
        H2[sort]
        H3[select]
        H4["typeHref (deprecated)"]
        H5["linkPages (deprecated)"]
        H6[indexLinks]
    end
    subgraph "Partials"
        P0[api.hbs]
        P1[api-module-index*.hbs]
        P4[api-global-index*.hbs]
        P2[api-member-index*.hbs]
        P3[api-sig-link*.hbs]
        P5["api-linked-type-list.hbs<br/>api-link.hbs"]
    end

    P --> H1
    P --> H2
    P --> H3
    P --> H4
    P --> H5
    P --> H6
    P --> P0
    P --> P1
    P --> P4
    P --> P2
    P --> P3
    P --> P5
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
   - `equals`: compares two values in templates; deprecated, use the dmd
     helper `equal`.
   - `sort`: sorts an array by the property named in `by` and renders the
     block with the sorted array; without `by`, with the array as is.
   - `select`: picks the modules and global symbols the index lists, in
     the order of the sorted array.
   - `indexLinks`: block helper that puts the page in front of the
     anchors dmd links with, in the inline links (`{@link}`) of
     descriptions and in the `url` of a type link; its `{{else}}` block
     renders dmd's `anchorName`.
   - `typeHref`: returns the page of the identifier a type names;
     deprecated, use `indexLinks`.
   - `linkPages`: puts the page in front of the inline links (`{@link}`)
     in descriptions; deprecated, use `indexLinks`.
5. Partials
   - `api`: the main partial of the index. It sorts the JSDoc data by `id`
     and renders the module section, then the global section.
   - `api-module-index-*`: module index layouts (`dl`, `table`, grouped),
     selected with the option `api-module-index-format`.
   - `api-global-index-*`: one section per kind of global symbol, in the
     layout of the option `api-module-index-format`.
   - `api-member-index-*`: member index layouts (list, grouped), selected
     with the option `member-index-format`.
   - `api-sig-link*`: member signatures that link to the member in the
     Markdown file generated for its source file.
   - `api-linked-type-list`, `api-link`: the return types of a signature,
     each linked to the page of the identifier it names (`indexLinks`).
6. Output
   - `api.md`, the global API index that links all Markdown files
     generated per source file.

## notes

- The flowchart is a Mermaid diagram. GitHub, Obsidian and VS Code render
  it.
- Helpers and partials are shown as subgraphs of the plugin.

[\[TOP\]](#dmd-grunt-jsdoc2md-pipeline) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)
