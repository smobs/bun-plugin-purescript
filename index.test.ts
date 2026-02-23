import { describe, test, expect, afterEach } from "bun:test";
import { mkdtempSync, mkdirSync, rmSync, utimesSync } from "node:fs";
import { resolve } from "path";
import { tmpdir } from "os";
import { resolveOutputDir } from "./index";

let tmpDirs: string[] = [];

function makeTmp(): string {
  const dir = mkdtempSync(resolve(tmpdir(), "bun-ps-test-"));
  tmpDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tmpDirs) {
    rmSync(dir, { recursive: true, force: true });
  }
  tmpDirs = [];
});

describe("resolveOutputDir", () => {
  test("only output/ exists → picks output/", () => {
    const tmp = makeTmp();
    mkdirSync(resolve(tmp, "output"));
    const origCwd = process.cwd();
    process.chdir(tmp);
    try {
      expect(resolveOutputDir()).toBe(resolve(tmp, "output"));
    } finally {
      process.chdir(origCwd);
    }
  });

  test("only output-es/ exists → picks output-es/", () => {
    const tmp = makeTmp();
    mkdirSync(resolve(tmp, "output-es"));
    const origCwd = process.cwd();
    process.chdir(tmp);
    try {
      expect(resolveOutputDir()).toBe(resolve(tmp, "output-es"));
    } finally {
      process.chdir(origCwd);
    }
  });

  test("both exist, output-es/ newer → picks output-es/", () => {
    const tmp = makeTmp();
    mkdirSync(resolve(tmp, "output"));
    mkdirSync(resolve(tmp, "output-es"));
    const past = new Date(Date.now() - 10000);
    utimesSync(resolve(tmp, "output"), past, past);
    const origCwd = process.cwd();
    process.chdir(tmp);
    try {
      expect(resolveOutputDir()).toBe(resolve(tmp, "output-es"));
    } finally {
      process.chdir(origCwd);
    }
  });

  test("both exist, output/ newer → picks output/", () => {
    const tmp = makeTmp();
    mkdirSync(resolve(tmp, "output"));
    mkdirSync(resolve(tmp, "output-es"));
    const past = new Date(Date.now() - 10000);
    utimesSync(resolve(tmp, "output-es"), past, past);
    const origCwd = process.cwd();
    process.chdir(tmp);
    try {
      expect(resolveOutputDir()).toBe(resolve(tmp, "output"));
    } finally {
      process.chdir(origCwd);
    }
  });

  test("neither exists → falls back to output/", () => {
    const tmp = makeTmp();
    const origCwd = process.cwd();
    process.chdir(tmp);
    try {
      expect(resolveOutputDir()).toBe(resolve(tmp, "output"));
    } finally {
      process.chdir(origCwd);
    }
  });

  test("explicit override → uses the provided path", () => {
    const origCwd = process.cwd();
    const tmp = makeTmp();
    process.chdir(tmp);
    try {
      expect(resolveOutputDir("custom-dir")).toBe(
        resolve(tmp, "custom-dir"),
      );
    } finally {
      process.chdir(origCwd);
    }
  });
});
