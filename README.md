# bun-plugin-purescript

Bun plugin that resolves `.purs` file imports to compiled PureScript output.

When a `.purs` file is imported, the plugin reads the module declaration,
then resolves to `output/<ModuleName>/index.js` (spago's default output).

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

### In a build script

```javascript
import { purescript } from "bun-plugin-purescript";

await Bun.build({
  entrypoints: ["src/index.ts"],
  plugins: [purescript],
  outdir: "dist",
});
```

Requires `spago build` to have run first so `output/` exists.
