// 방학도시락 빌드: src/ → index.html (외부 스크립트 0개, CSP 적용)
// 사용법: npm install && npm run build
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { transformSync } from "@babel/core";
import { minify } from "terser";

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, "utf8");
const sha = (algo, s) => createHash(algo).update(s, "utf8").digest("base64");

// Pretendard 폰트 CSS(버전 고정)의 무결성 해시. 폰트 파일이 바뀌면 브라우저가 거부합니다.
const FONT_SRI = "sha384-STKhRt1NV3HXjdmg+AShIj4xPalD60MD7yH6ukZ6j92lz4b5f/7O/FB+LFVBipAU";

// 1) Tailwind: 실제로 쓰는 클래스만 뽑아 CSS 생성
writeFileSync(".tw-input.css", "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n" + read("src/styles.css"));
execFileSync(process.execPath, [require.resolve("tailwindcss/lib/cli.js"), "-c", "tailwind.config.cjs", "-i", ".tw-input.css", "-o", ".tw-out.css", "--minify"], { stdio: "inherit" });
const css = read(".tw-out.css");

// 2) JSX → 일반 JS (브라우저 Babel 제거)
const jsx = read("src/app.jsx");
const compiled = transformSync(jsx, { presets: [["@babel/preset-react", { runtime: "classic" }]], babelrc: false, configFile: false }).code;
const app = (await minify(compiled, { compress: true, mangle: true, format: { ascii_only: false } })).code;

// 3) React 18.3.1 (버전 고정, 파일 안에 포함)
const react = read("node_modules/react/umd/react.production.min.js");
const reactDom = read("node_modules/react-dom/umd/react-dom.production.min.js");
const js = [react, reactDom, app].join("\n;\n").replace(/<\/script/gi, "<\\/script");

// 4) CSP: 이 파일 안의 스크립트만 실행, 외부 전송 차단
const csp = [
  "default-src 'none'",
  `script-src 'sha256-${sha("sha256", "\n" + js + "\n")}'`,
  "style-src 'unsafe-inline' https://cdn.jsdelivr.net",
  "font-src https://cdn.jsdelivr.net data:",
  "img-src data: blob:",
  "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'"
].join("; ");

const html = read("template.html")
  .replace("__CSP__", csp)
  .replace("__FONT_SRI__", FONT_SRI)
  .replace("__CSS__", () => css)
  .replace("__JS__", () => js);
writeFileSync("index.html", html);
console.log(`index.html 생성 완료 — ${(html.length / 1024).toFixed(0)} KB`);
