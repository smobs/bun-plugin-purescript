import { plugin } from "bun";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "path";

const OUTPUT = resolve(process.cwd(), "output");

const purescript = {
  name: "purescript",
  setup(build: any) {
    build.onResolve({ filter: /\.purs$/ }, (args: any) => {
      const dir = args.resolveDir ?? dirname(args.importer);
      const absPath = resolve(dir, args.path);
      const source = readFileSync(absPath, "utf8");
      const match = source.match(/^module\s+([\w.]+)/m);
      if (!match) throw new Error(`No module declaration in ${absPath}`);
      return { path: resolve(OUTPUT, match[1], "index.js") };
    });
  },
};

plugin(purescript);
export { purescript };
export default purescript;
