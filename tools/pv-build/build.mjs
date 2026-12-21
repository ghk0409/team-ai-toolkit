import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
const CL = path.resolve(process.env.ATLAS_DIR || "atlas");
const globals = { "react": "React", "react-dom": "ReactDOM", "react-dom/client": "ReactDOMClient", "react/jsx-runtime": "ReactJSX", "react/jsx-dev-runtime": "ReactJSX" };
const globalsPlugin = { name: "globals", setup(b) {
  b.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, a => globals[a.path] ? { path: a.path, namespace: "g" } : null);
  b.onLoad({ filter: /.*/, namespace: "g" }, a => ({ contents: `module.exports = window.${globals[a.path]};`, loader: "js" }));
}};
const misc = { name: "misc", setup(b) {
  b.onResolve({ filter: /\?raw$/ }, a => ({ path: a.path.replace(/\?raw$/, "").replace(/^@\//, CL + "/src/"), namespace: "raw" }));
  b.onLoad({ filter: /.*/, namespace: "raw" }, a => ({ contents: fs.readFileSync(a.path, "utf8"), loader: "text" }));
  b.onResolve({ filter: /\.css$/ }, a => ({ path: a.path, namespace: "nocss" }));
  b.onLoad({ filter: /.*/, namespace: "nocss" }, () => ({ contents: "", loader: "js" }));
}};
fs.writeFileSync("tsconfig.pv.json", JSON.stringify({ compilerOptions: { baseUrl: CL, paths: { "@/*": ["src/*"] }, jsx: "react-jsx" } }));
const common = { bundle: true, minify: true, format: "iife", target: "es2020", jsx: "automatic", tsconfig: "tsconfig.pv.json", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.BASE_URL": '"/"' }, loader: { ".png": "dataurl", ".svg": "dataurl", ".jpg": "dataurl", ".webp": "dataurl", ".woff2": "empty" }, logLevel: "error" };
await esbuild.build({ ...common, entryPoints: ["runtime.tsx"], outfile: "out/runtime.js" });
const cats = fs.readdirSync("entries").filter(f => f.endsWith(".tsx"));
let fail = [];
for (const f of cats) {
  try { await esbuild.build({ ...common, entryPoints: ["entries/" + f], outfile: "out/c-" + f.replace(".tsx", ".js"), plugins: [globalsPlugin, misc] }); }
  catch (e) { fail.push(f + ": " + (e.errors?.[0]?.text || e.message).slice(0, 200)); }
}
console.log("built", cats.length - fail.length, "of", cats.length); fail.forEach(x => console.log("FAIL", x));
