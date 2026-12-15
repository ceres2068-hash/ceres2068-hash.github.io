import fs from 'node:fs'
import { config,academic } from '../src/utils/content.mjs'
import { images } from '../src/utils/images.mjs'
import { paths,labels,base,site } from '../src/utils/paths.mjs'

const out='.generated/public'
fs.rmSync('.generated',{recursive:true,force:true})
fs.mkdirSync(out+'/media',{recursive:true})
const info=config(), data=academic()
const photos=await images(out)
const [portrait]=await images(out,'portrait')
const urls=Object.fromEntries(Object.entries(paths).map(([k,p])=>[k,base+p]))
fs.writeFileSync('.generated/data.json',JSON.stringify({info,...data,photos,portrait,base,site,labels,urls}))

// Only publish linked documents. Never copy public/ wholesale.
const links=new Set()
function scan(value) {
  if(typeof value==='object' && value) Object.values(value).forEach(scan)
  if(typeof value!=='string') return
  if(value.startsWith(base+'documents/')) links.add(value)
  for(const [,href] of value.matchAll(/href="([^"]+)"/g)) if(href.startsWith(base+'documents/')) links.add(href)
}
scan(data)
for(const href of links) {
  const relative=decodeURIComponent(href.slice(base.length).split(/[?#]/)[0])
  if(!/^documents\/(?:(?:publications|manuscripts|slides|handouts)\/)?[^./\\][^/\\]*\.pdf$/i.test(relative))
    throw Error('Invalid document path: '+href)
  fs.mkdirSync(out+'/'+relative.slice(0,relative.lastIndexOf('/')),{recursive:true})
  fs.copyFileSync('public/'+relative,out+'/'+relative)
}
const initials=info.name.trim().split(/\s+/).slice(0,2).map(n=>Array.from(n)[0]).join('').replace(/[<>&]/g,'')
fs.writeFileSync(out+'/favicon.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="white"/><text x="20" y="29" font-size="24" font-family="Helvetica,Arial,sans-serif" fill="#222" text-anchor="middle">${initials}</text></svg>`)
fs.writeFileSync(out+'/robots.txt','User-agent: *\nAllow: /\n'+(site?'Sitemap: '+site+base+'sitemap.xml\n':''))
if(site) fs.writeFileSync(out+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.values(urls).map(u=>'<url><loc>'+site+u+'</loc></url>').join('')+'</urlset>')
console.log(`Content ready: ${photos.length} photos, ${links.size} linked documents`)
