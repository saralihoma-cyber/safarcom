import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { strToU8, zipSync } from 'fflate'

// Only publish the project files listed here. Never include the environment or machine-specific files.
const ordered = [
  'package.json', 'tsconfig.json', 'vite.config.ts', 'index.html', 'src/main.tsx', 'src/App.tsx',
  'src/config/affiliateLinks.ts', 'src/context/AppContext.tsx', 'src/data/mockData.ts',
  'src/components/SearchCard.tsx', 'src/components/ResultsSection.tsx',
  'src/usePopup.ts', 'src/index.css', 'tsconfig.app.json', 'tsconfig.node.json', 'eslint.config.js',
  'public/favicon.svg', 'vercel.json', 'tools/source.mjs', 'README.md',
]
const resources = ['package-lock.json', 'public/data/airports.json', ...readdirSync('public/images')
  .filter(file => file.endsWith('.webp')).map(file => `public/images/${file}`)]
const output = 'public/source'
const paths = [...ordered, ...resources, `${output}/index.html`, `${output}/Safarcom.txt`]
mkdirSync(output, { recursive: true })
const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
function source(file) {
  const text = readFileSync(file, 'utf8')
  // Standalone builds need neither the host's injected preview script nor its optional Vite hook.
  if (file === 'index.html') return text.replace(/\n\s*<script data-element-picker>[\s\S]*<\/script>/, '').replace('lang="en"', 'lang="fr"')
  if (file === 'vite.config.ts') return text.replace(/\n  try \{[\s\S]*?\n  \} catch \{[^\n]*\}/, '')
  return text
}
function tree(entries, prefix = '') {
  const names = [...new Set(entries.map(name => name.split('/')[0]))].sort()
  return names.map((name, i) => {
    const last = i === names.length - 1
    const children = entries.filter(p => p.startsWith(`${name}/`)).map(p => p.slice(name.length + 1))
    const label = `${prefix}${last ? '└── ' : '├── '}${name}`
    return children.length ? `${label}/\n${tree(children, prefix + (last ? '    ' : '│   '))}` : label
  }).join('\n')
}
const structure = 'Safarcom/\n' + tree(paths)
const files = ordered.map(file => ({ file, code: source(file) }))
const archive = Object.fromEntries(files.map(({ file, code }) => [file, strToU8(code)]))
for (const file of resources) archive[file] = [new Uint8Array(readFileSync(file)), { level: file.endsWith('.webp') ? 0 : 6 }]
const listing = structure + '\n\n' + files.map(({ file, code }) => `──── ${file} ────\n${code}`).join('\n\n')
writeFileSync(`${output}/Safarcom.txt`, listing)
const number = i => String(i + 1).padStart(2, '0')
const languages = (fr, en, ar) => `<span class="fr">${fr}</span><span class="en">${en}</span><span class="ar">${ar}</span>`
const title = languages('Code source', 'Source code', 'الكود المصدري')
const copy = languages('Copier', 'Copy', 'نسخ')
const zipButton = `<a href="/source/Safarcom.zip" download>${languages('Télécharger le projet', 'Download project', 'تنزيل المشروع')} · ZIP</a>`
const sections = files.map(({ file, code }, i) => `<section id="file-${i}"><header dir="ltr"><b>${number(i)}</b><h2>${file}</h2><button>${copy}</button></header><pre dir="ltr"><code>${esc(code)}</code></pre></section>`).join('\n')
const links = ordered.map((file, i) => `<a dir="ltr" href="#file-${i}"><b>${number(i)}</b> ${file}</a>`).join('\n')
const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.svg">
<title>Safarcom • Code source</title>
<style>
body{margin:0;background:#f4f8fd;color:#102447;font:15px/1.55 system-ui,sans-serif}main,nav{width:min(1160px,92%);margin:auto}nav{display:flex;align-items:center;justify-content:space-between;min-height:75px}nav a{font-size:23px;letter-spacing:-1px;color:#102447;display:flex;align-items:center;font-weight:800}nav img{width:38px;margin-inline-end:5px}a{text-decoration:none;color:#135dd7}h1{letter-spacing:-1px;font-size:clamp(25px,4vw,42px);line-height:1.2;margin:0 0 16px}p{max-width:780px;font-size:16px}.lead{background:#1259cf;color:white;padding:36px;border-radius:22px}.lead a{display:inline-block;padding:10px 14px;background:#fff;border-radius:10px;font-weight:650;margin:7px 9px 0 0;font-size:14px}.lead a:hover{background:#f0f6ff}select,button{font:inherit;color:#1259cf;font-size:14px;font-weight:600;cursor:pointer;background:#eff5ff;border:none;border-radius:8px;padding:8px 13px}section{margin:28px 0;background:#fff;border:1px solid #dae4f1;border-radius:16px;scroll-margin-top:14px}header{position:sticky;top:0;border-radius:16px 16px 0 0;padding:16px 22px;background:white;display:flex;align-items:center;gap:12px;border-bottom:1px solid #dae4f1}h2{font-size:16px;margin:0;overflow-wrap:anywhere}b{color:#7286a3;font-variant-numeric:tabular-nums;margin-right:7px}button{margin-left:auto}pre{overflow:auto;max-width:100%;font:13px/1.65 ui-monospace,Consolas,monospace;background:#112442;color:#deedff;margin:0;padding:22px;border-radius:0 0 15px 15px;tab-size:2}.toc{display:grid;grid-template-columns:1fr 1fr}.toc pre{border-radius:0 0 0 15px}.links{display:flex;flex-direction:column;gap:10px;align-items:flex-start;padding:22px;font-size:14px;overflow-wrap:anywhere;min-width:0}.links a:hover{text-decoration:underline}.top{position:fixed;bottom:16px;right:16px;display:grid;place-items:center;border-radius:50%;height:44px;width:44px;background:#1368f3;color:white;box-shadow:0 3px 10px #0002;font-size:22px}footer{padding-bottom:32px;font-size:13px;color:#506585}html:not([lang=fr]) .fr,html:not([lang=en]) .en,html:not([lang=ar]) .ar{display:none}@media(max-width:760px){.lead{padding:22px}.toc{display:flex;flex-direction:column}.toc pre{border-radius:0}header{padding:13px;gap:4px}h2{font-size:13px}pre{font-size:12px;padding:14px}.links{font-size:13px;padding:14px}}
</style></head>
<body><nav id="top"><a dir="ltr" href="/"><img alt="" src="/favicon.svg">Safarcom</a><select aria-label="Language"><option value="fr">Français</option><option value="en">English</option><option value="ar">العربية</option></select></nav>
<main><div class="lead"><h1>${title}</h1><p>${languages('Arborescence et fichiers complets, dans l’ordre. L’archive ZIP contient aussi les images, le répertoire local des aéroports et le fichier de verrouillage des dépendances.', 'Project tree and complete files in order. The ZIP includes all images, the local airport directory and the dependency lock file.', 'شجرة المشروع والكود الكامل لكل ملف بالترتيب. يحتوي الأرشيف أيضًا على الصور وبيانات المطارات المحلية وملف قفل الحزم.')}</p>
<p dir="ltr"><code>npm ci &amp;&amp; npm run source &amp;&amp; npm run build</code> &nbsp; → &nbsp; <code>dist/</code></p>
${zipButton}<a href="/source/Safarcom.txt" download>${title} · TXT</a></div>
<section id="tree"><header><h2>${languages('Arborescence du projet', 'Project tree', 'شجرة ملفات المشروع')}</h2></header><div class="toc" dir="ltr"><pre>${esc(structure)}</pre><div class="links">${links}</div></div></section>
${sections}
<footer>${languages('Données locales des aéroports :', 'Offline airport data:', 'بيانات المطارات المحلية:')} OurAirports · airports-json (Jet Set Expert, ISC) · <a href="/data/airports.json" download>airports.json</a></footer></main><a class="top" href="#top" aria-label="Top">↑</a>
<script>
const select=document.querySelector('select');function setLanguage(value){select.value=value;document.documentElement.lang=value;document.documentElement.dir=value==='ar'?'rtl':'ltr'}
try{setLanguage(localStorage.getItem('safarcom.lang')==='en'?'en':'fr')}catch{setLanguage('fr')}
select.onchange=()=>setLanguage(select.value)
document.querySelectorAll('button').forEach(button=>{button.onclick=async()=>{const node=button.closest('section').querySelector('code');const previous=button.innerHTML;try{await navigator.clipboard.writeText(node.textContent)}catch{const range=document.createRange();range.selectNodeContents(node);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);if(!document.execCommand('copy'))return}button.textContent='✓';setTimeout(()=>{button.innerHTML=previous},1200)}})
</script></body></html>`
writeFileSync(`${output}/index.html`, html)
// Include a standalone viewer without a recursive link to the archive containing it.
archive[`${output}/index.html`] = strToU8(html.replace(zipButton, ''))
archive[`${output}/Safarcom.txt`] = strToU8(listing)
writeFileSync(`${output}/Safarcom.zip`, zipSync(archive, { level: 6 }))
