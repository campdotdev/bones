import ts from "typescript";
import { existsSync, readFileSync } from "node:fs";
import type { Example } from "./catalog";

export type Field = { name: string; start: number; end: number; hint: string };
export type ExampleSource = { component: string; fields: Field[]; querySetup?: string };

// These attributes belong to the playground, not to the code the reader needs.
function clean(code: string) {
  return code.replace(/\s+data-(?:field|check)=(?:"[^"]*"|\{.*?\}(?=[\s>]))/g, "");
}

function describe(open: ts.JsxOpeningLikeElement) {
  const tag = open.tagName.getText();
  const props = open.getText();
  if (tag === "Photo") return "The photo wrapper holds its size until the image decodes.";
  if (tag === "Portrait") return "An empty circular block reserves the avatar’s space.";
  if (tag === "Identity")
    return "The avatar and text fields fill independently as their data arrives.";
  if (tag === "RevenueChart") return "The chart uses an empty block until the data is ready.";
  if (props.includes("data-bone-lines")) {
    if (props.includes("data-bone-reserve"))
      return "The field keeps the same number of lines after the text arrives.";
    return "The line count sets the number of bars while the field is empty.";
  }
  const width = props.match(/data-bone-width="([^"]+)"/)?.[1];
  if (width) return `The bar is ${width} wide. The text takes its natural width when it arrives.`;
  if (props.includes("data-bone-width"))
    return "Each row sets its own bar width to fit the expected value.";
  if (props.includes('data-bone="inline"'))
    return "The placeholder fits inside the surrounding line of text.";
  if (props.includes('data-bone="block"')) return "An empty block reserves space for the content.";
  if (props.includes('data-bone="text"'))
    return "The text attribute gives this element a loading bar.";
  if (tag === "CardTitle" || tag === "CardDescription")
    return "Bones skips unmarked divs. Set a width or line count to opt in.";
  return "Bones paints a bar only when this field is empty and its region is busy.";
}

// Parse the component on the server. Repeated rows share the JSX range of their template.
export function readExample(example: Example): ExampleSource {
  const path = `examples/${example.file}.tsx`;
  const file = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
  const fn = file.statements.find(
    (node) => ts.isFunctionDeclaration(node) && node.name?.text === example.component,
  );
  if (!fn) throw new Error("Missing example source for " + example.component);
  const fields: Field[] = [];
  const line = (offset: number) => clean(file.text.slice(fn.getStart(), offset)).split("\n").length;
  function visit(node: ts.Node) {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const open = ts.isJsxElement(node) ? node.openingElement : node;
      for (const prop of open.attributes.properties) {
        if (!ts.isJsxAttribute(prop) || prop.name.getText() !== "data-field") continue;
        if (!prop.initializer || !ts.isStringLiteral(prop.initializer))
          throw new Error("Expected a field name in " + path);
        fields.push({
          name: prop.initializer.text,
          start: line(node.getStart()),
          end: line(node.getEnd()),
          hint: describe(open),
        });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(fn);
  const setupPath = `examples/queries/${example.id}.tsx`;
  const querySetup = existsSync(setupPath) ? readFileSync(setupPath, "utf8").trim() : undefined;
  return { component: clean(fn.getText()), fields, querySetup };
}
