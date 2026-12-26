import path from "node:path";
import ts from "typescript";
import { expect, test } from "vite-plus/test";
import { catalog } from "./catalog";
import { readExample } from "./example-source";

test("every Setup snippet type-checks against its component and sample responses", () => {
  const files = new Map<string, string>();
  for (const example of catalog) {
    const { component, setup } = readExample(example);
    expect(component + setup, example.name).not.toMatch(/fields\(state\)|\bstate=|\bstep=/);
    expect(setup, example.name).toContain("useQuery(");
    expect(setup, example.name).toContain("aria-busy=");
    expect(setup.includes("data-bone-reserve"), example.name).toBe(!!example.reserve);
    files.set(path.resolve("examples/queries", example.id + ".tsx"), setup);
  }

  // The generated panels import the real components, just like the live guide.
  const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd());
  const host = ts.createCompilerHost(options);
  const read = host.readFile;
  host.readFile = (file) => files.get(file) ?? read(file);
  const program = ts.createProgram([...files.keys()], options, host);
  const errors = [...files.keys()].flatMap((path) => {
    const file = program.getSourceFile(path)!;
    return [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)];
  });
  expect(ts.formatDiagnostics(errors, host)).toBe("");
}, 20000);
