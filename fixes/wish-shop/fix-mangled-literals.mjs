#!/usr/bin/env node
// 修正导入包内被批量改坏的 "(1)" → "_1" 字面量。
// 症状：浏览器报 SyntaxError: Unexpected identifier 'while_1'；
// 成因：打包/处理环节把 `while(1)` 写成 `while_1`、`.slice(1)` 写成 `.slice_1`。
// 用法：node fix-mangled-literals.mjs <file.js> [--write]
import { readFileSync, writeFileSync } from 'node:fs'

const [file, flag] = process.argv.slice(2)
if (!file) { console.error('usage: node fix-mangled-literals.mjs <file.js> [--write]'); process.exit(2) }

let src = readFileSync(file, 'utf8')
const rules = [
  [/\bwhile_1\b/g, 'while(1)'],
  [/\.slice_1\b/g, '.slice(1)'],
  [/\bfor_1\b/g, 'for(1)'],
  [/\b_1\b=/g, '(1)='],
]
let total = 0
for (const [re, to] of rules) {
  const n = (src.match(re) || []).length
  if (n) { src = src.replace(re, to); console.log(`${re} -> ${to}: ${n}`); total += n }
}
if (!total) { console.log('no mangled literal found'); process.exit(0) }
if (flag === '--write') { writeFileSync(file, src); console.log(`written ${file}`) }
else console.log('dry-run only; add --write to apply')
