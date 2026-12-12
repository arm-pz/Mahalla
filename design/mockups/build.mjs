import fs from "node:fs";
const names = ["jali-light", "saff", "notice-board", "radar-night", "open-ledger", "the-walk", "lit-windows", "forty", "tasbih"];
for (let i = 1; i <= names.length; i++) { const html = (await import(`./d${i}.mjs`)).default; fs.mkdirSync(`out/${names[i-1]}`, { recursive: true }); fs.writeFileSync(`out/${names[i-1]}/index.html`, html); console.log(names[i-1], html.length); }
