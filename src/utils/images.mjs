import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { compare, metadata, fail } from './content.mjs'
import { base } from './paths.mjs'

export async function images(out, folder='photography') {
  const portrait=folder==='portrait', dir='public/images/'+folder
  if (!fs.existsSync(dir)) return []
  const names=fs.readdirSync(dir,{withFileTypes:true}).filter(d=>d.isFile() &&
    (portrait ? ['portrait.jpg','portrait.webp'].includes(d.name) : /^[^.].*\.(jpe?g|png|webp|avif)$/i.test(d.name))).map(d=>d.name).sort(compare)
  if (portrait && names.length>1) fail(dir,'portrait','请只保留 portrait.jpg 或 portrait.webp 中的一个文件')
  const captions=portrait ? {} : metadata(), photos=[]
  for (const name of names) {
    const file=path.join(dir,name)
    try {
      const bytes=fs.readFileSync(file)
      const hash=createHash('sha256').update(bytes).digest('hex').slice(0,18)
      const source=sharp(bytes).autoOrient()
      const {width,height,orientation}=await source.metadata()
      const [w,h]=orientation>=5 ? [height,width] : [width,height]
      const max=Math.min(w,Math.round((portrait?1400:3000)*w/Math.max(w,h)))
      const widths=[...new Set([480,800,1200,max].map(n=>Math.min(n,max)))]
      const variants=[]
      for (const size of widths) {
        const filename=`media/${hash}-${size}.webp`
        await source.clone().resize({width:size,withoutEnlargement:true}).webp({quality:size===max?93:86}).toFile(path.join(out,filename))
        variants.push({size,url:base+filename})
      }
      const meta=captions[name]||{}
      const label=[meta.title,meta.location,meta.year].filter(Boolean).join(' · ')
      photos.push({width:w,height:h,src:variants[Math.min(1,variants.length-1)].url,
        srcset:variants.map(v=>v.url+' '+v.size+'w').join(', '),large:variants.at(-1).url,
        caption:[label,meta.description].filter(Boolean).join(' — '),
        alt:meta.alt||meta.description||label||'Photograph '+(photos.length+1)})
    } catch(e) { fail(file,'image',e.message) }
  }
  return photos
}
