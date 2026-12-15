import fs from 'node:fs'
import path from 'node:path'
import { paths, base, site } from '../src/utils/paths.mjs'
import assert from 'node:assert/strict'

const root=path.resolve('dist')
const origin=site||'https://example.invalid'
for(const route of Object.values(paths)){
  const file=path.join(root,route,'index.html')
  const html=fs.readFileSync(file,'utf8')
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,file+' h1')
  assert.equal((html.match(/aria-current="page"/g)||[]).length,1,file+' current navigation')
  if(site) assert.ok(html.includes('href="'+site+base+route+'"'),file+' canonical')
  const check=href=>{
    if(!href || href.startsWith('#')) return
    const url=new URL(href.replaceAll('&amp;','&'),origin+base+route)
    if(url.origin!==origin) return
    const report=file+' → '+href
    assert.ok(url.pathname.startsWith(base),report)
    const rel=decodeURIComponent(url.pathname.slice(base.length))
    const target=path.resolve(root,rel,rel.endsWith('/')||!rel?'index.html':'')
    assert.ok(target.startsWith(root+path.sep) && fs.existsSync(target) && fs.statSync(target).isFile(),report)
  }
  for(const [,href] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) check(href)
  for(const [,set] of html.matchAll(/\ssrcset="([^"]+)"/g)) for(const item of set.split(',')) check(item.trim().split(' ')[0])
}
const bytes=fs.readdirSync(root,{recursive:true}).map(name=>fs.statSync(path.join(root,name))).reduce((n,f)=>n+(f.isFile()?f.size:0),0)
assert.ok(bytes<1_000_000_000,'站点过大，请精简图片和文档')
console.log('Checked 4 pages and internal assets, '+(bytes/1e6).toFixed(2)+' MB')
