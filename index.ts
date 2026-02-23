import { plugin } from "bun";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve, dirname } from "path";

export function resolveOutputDir(output?: string): string {
  if (output) return resolve(process.cwd(), output);

  const cwd = process.cwd();
  const stdDir = resolve(cwd, "output");
  const esDir = resolve(cwd, "output-es");
  const stdExists = existsSync(stdDir);
  const esExists = existsSync(esDir);

  if (stdExists && esExists) {
    return statSync(esDir).mtimeMs > statSync(stdDir).mtimeMs ? esDir : stdDir;
  }
  if (esExists) return esDir;
  return stdDir;
}

export function purescriptPlugin(options: { output?: string } = {}) {
  return {
    name: "purescript",
    setup(build: any) {
      const outputDir = resolveOutputDir(options.output);
      build.onResolve({ filter: /\.purs$/ }, (args: any) => {
        const dir = args.resolveDir ?? dirname(args.importer);
        const absPath = resolve(dir, args.path);
        const source = readFileSync(absPath, "utf8");
        const match = source.match(/^module\s+([\w.]+)/m);
        if (!match) throw new Error(`No module declaration in ${absPath}`);
        return { path: resolve(outputDir, match[1], "index.js") };
      });
    },
  };
}

const purescript = purescriptPlugin();
plugin(purescript);
export { purescript };
export default purescript;
