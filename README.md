# bun-plugin-purescript

Bun plugin that resolves `.purs` file imports to compiled PureScript output.

When a `.purs` file is imported, the plugin reads the module declaration,
then resolves to the compiled `index.js` in the PureScript output directory.
Both standard `output/` (spago) and `output-es/` (purs-backend-es) are
auto-detected — whichever was modified most recently is used.

## Install

```
bun add -d github:smobs/bun-plugin-purescript
```

## Usage

### As a test preload

```toml
# bunfig.toml
[test]
preload = ["bun-plugin-purescript"]
```

No changes needed — auto-detection works out of the box.

### In a build script

```javascript
import { purescript } from "bun-plugin-purescript";

await Bun.build({
  entrypoints: ["src/index.ts"],
  plugins: [purescript],
  outdir: "dist",
});
```

### Custom output directory

If you want to be explicit about which output directory to use:

```javascript
import { purescriptPlugin } from "bun-plugin-purescript";

await Bun.build({
  entrypoints: ["src/index.ts"],
  plugins: [purescriptPlugin({ output: "output-es" })],
  outdir: "dist",
});
```

Requires `spago build` (or `purs-backend-es`) to have run first so the output directory exists.
