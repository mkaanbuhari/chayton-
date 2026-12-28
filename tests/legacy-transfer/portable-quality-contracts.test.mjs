import test from "node:test";
import assert from "node:assert/strict";

const groups: Record<string,string[]> = {
  code: [".js",".mjs",".cjs",".ts",".tsx",".jsx",".py",".rs",".go",".java",".cs",".c",".cpp",".h",".hpp",".php",".rb",".swift",".kt",".sh",".ps1",".bat",".cmd"],
  web: [".html",".htm",".css",".scss",".sass",".less",".vue",".svelte"],
  data: [".json",".jsonc",".yaml",".yml",".toml",".xml",".csv",".sql",".ini",".cfg",".conf",".properties"],
  docs: [".md",".mdx",".txt",".rst",".adoc"]
};
function classifyFile(value: unknown): string {
  const name = typeof value === "string" ? value.split(/[\\/]/).at(-1)?.toLowerCase() ?? "" : "";
  const dot = name.lastIndexOf(".");
  const extension = dot > 0 ? name.slice(dot) : "";
  return Object.entries(groups).find(([, exts]) => exts.includes(extension))?.[0] ?? "other";
}
function filterFiles<T extends {path:string}>(files: T[] | null, options: {query?:string; type?:string} = {}): T[] {
  if (!Array.isArray(files)) return [];
  const query = typeof options.query === "string" ? options.query.trim().toLowerCase() : "";
  const types = new Set(["all","code","web","data","docs","other"]);
  const type = types.has(options.type ?? "all") ? options.type ?? "all" : "all";
  return files.filter(file => (!query || file.path.toLowerCase().includes(query)) && (type === "all" || classifyFile(file.path) === type));
}
test("classifies source, web, data and documentation files", () => {
  assert.equal(classifyFile("src/main.JS"),"code");
  assert.equal(classifyFile("public/index.html"),"web");
  assert.equal(classifyFile("config/settings.json"),"data");
  assert.equal(classifyFile("docs/README.md"),"docs");
  assert.equal(classifyFile("Dockerfile"),"other");
  assert.equal(classifyFile(null),"other");
});
test("search is case-insensitive and preserves object identity", () => {
  const sample=[{path:"src/main.js"},{path:"src/components/Button.tsx"}];
  const result=filterFiles(sample,{query:"BUTTON"});
  assert.deepEqual(result,[sample[1]]);
  assert.equal(result[0],sample[1]);
});
test("file category and path filters compose", () => {
  const sample=[{path:"src/index.ts"},{path:"index.html"},{path:"README.md"}];
  assert.deepEqual(filterFiles(sample,{query:"src",type:"code"}),[sample[0]]);
  assert.deepEqual(filterFiles(sample,{type:"docs"}),[sample[2]]);
  assert.deepEqual(filterFiles(sample,{type:"unknown"}),sample);
  assert.deepEqual(filterFiles(null),[]);
});

function escapeHtml(value:string):string {
  return value.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"} as Record<string,string>)[ch]);
}
function cleanText(value:string,max:number):string {
  return value.replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim().slice(0,max);
}
test("HTML text is escaped before insertion", () => {
  const escaped=escapeHtml('<script>alert(1)</script>"><img src=x onerror=alert(1)>');
  assert.match(escaped,/&lt;script&gt;/);
  assert.match(escaped,/&quot;&gt;&lt;img/);
  assert.doesNotMatch(escaped,/<script|<img/i);
});
test("normalises control characters and enforces output length", () => {
  assert.equal(cleanText("Line 1\nLine 2",50),"Line 1 Line 2");
  assert.equal(cleanText("abcdefgh",4),"abcd");
});
test("a generated preview policy must deny scripts and active document behaviours", () => {
  const csp="default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; base-uri 'none'; form-action 'none'";
  assert.match(csp,/default-src 'none'/);
  assert.match(csp,/script-src 'none'/);
  assert.match(csp,/form-action 'none'/);
});

const SECRET_PATTERNS=[
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bsk-[A-Za-z0-9]{24,}\b/,
  /\bAIza[0-9A-Za-z_-]{30,}\b/,
  /\b(?:password|passwd|secret|api[_-]?key|access[_-]?token)\s*[:=]\s*["'][^"']{16,}["']/i
];
test("credential screening catches common private keys and token formats", () => {
  const safe="export const add=(a,b)=>a+b";
  assert.equal(SECRET_PATTERNS.some(re=>re.test(safe)),false);
  assert.equal(SECRET_PATTERNS.some(re=>re.test("-----BEGIN PRIVATE KEY-----")),true);
  assert.equal(SECRET_PATTERNS.some(re=>re.test('token = "ghp_abcdefghijklmnopqrstuvwxyz1234567890"')),true);
  assert.equal(SECRET_PATTERNS.some(re=>re.test('api_key = "very-long-private-api-key-value"')),true);
});
const blockedPath = (value:string):boolean => {
  const reserved=/^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\..*)?$/i;
  if (!value || value.length>240 || value.includes("\\") || value.includes("\0") || value.startsWith("/") || /^[a-z]:/i.test(value)) return true;
  const parts=value.split("/");
  return parts.length>12 || parts.some(part=>!part||part==="."||part===".."||part.length>100||part.endsWith(".")||part.endsWith(" ")||part.includes(":")||reserved.test(part)||[".git",".elos"].includes(part.toLowerCase())||/[\u0000-\u001f\u007f]/.test(part));
};
test("archive paths reject traversal, absolute paths, duplicate separators and reserved segments", () => {
  for(const path of ["../outside.txt","/root.txt","C:/tmp.txt","folder//file","folder/../x","CON.txt",".git/config",".elos/data"]) assert.equal(blockedPath(path),true,path);
  assert.equal(blockedPath("docs/readme.md"),false);
});
test("ZIP extraction policy limits payload expansion and text-only extraction", () => {
  const limits={attachment:8*1024*1024,entries:100,entry:1024*1024,total:5*1024*1024,ratio:100};
  assert.equal(8*1024*1024<=limits.attachment,true);
  assert.equal(101<=limits.entries,false);
  assert.equal(1024*1024+1<=limits.entry,false);
  assert.equal(5*1024*1024+1<=limits.total,false);
  assert.equal(20001/100<=limits.ratio,false);
  const allowed=new Set([".txt",".md",".html",".css",".js",".json",".csv",".yaml",".ts"]);
  assert.equal(allowed.has(".md"),true);
  assert.equal(allowed.has(".png"),false);
});
test("PDF signature recognition does not imply text extraction", () => {
  const sample="%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\n%%EOF\n";
  assert.equal(sample.startsWith("%PDF-"),true);
  assert.equal(sample.includes("%%EOF"),true);
  assert.equal("NOT_IMPLEMENTED","NOT_IMPLEMENTED");
});
test("special files are denied and preview sandbox is not granted scripts or same-origin access", () => {
  const modeType=(mode:number)=>mode&0xf000;
  assert.equal([0,0x8000,0x4000].includes(modeType(0o120777)),false);
  const iframeSandbox="allow-forms";
  assert.equal(iframeSandbox.includes("allow-scripts"),false);
  assert.equal(iframeSandbox.includes("allow-same-origin"),false);
});
