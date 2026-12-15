import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { execFileSync } from 'node:child_process'

export function sandbox(){
  const dir=fs.mkdtempSync(path.resolve('.test-'))
  for(const name of ['src','scripts','astro.config.mjs','package.json']) fs.cpSync(name,path.join(dir,name),{recursive:true})
  const write=(file,data)=>{
    const dest=path.join(dir,file)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    fs.writeFileSync(dest,data)
  }
  write('content/site.yaml','name: "Local test"\ndescription: "Preview only"')
  const run=(file,args=[])=>execFileSync(process.execPath,[file,...args],{
    cwd:dir,encoding:'utf8',env:{...process.env,SITE_URL:'https://example.invalid/test/',ASTRO_TELEMETRY_DISABLED:'1'},
    stdio:'pipe'
  })
  function prepare(){
    run('scripts/prepare.mjs')
    return JSON.parse(fs.readFileSync(dir+'/.generated/data.json'))
  }
  return {dir,write,prepare,run,clean:()=>fs.rmSync(dir,{recursive:true,force:true})}
}
export const paper='content/research/working-papers/sample.md'
export const publication='content/publications/sample.md'
export const talk='content/research/presentations/sample.md'
export const gallery='public/images/photography/'
export const md=(fields,body='')=>'---\n'+fields+'\n---\n'+body
export async function populate(write){
  write('content/about.md','**Local test** · 中文测试\n\n[Research](/research/)')
  write('content/research/interests.md','*Local preview only.*')
  write(paper,md('title: "Test paper"\ndescription: "Test description."\nstatus: "Preview"\nhandout: "missing.pdf"\ndate: "2026-01"\nonRequest: true','Test **abstract**.'))
  write('content/research/works-in-progress/minimal.md',md('title: "Title only"'))
  write(publication,md('title: "测试译文"\ncategory: Translations\nstatus: Accepted\ntranslators: ["A", "B"]','测试摘要。'))
  write(talk,md(`title: "Test event"
events:
  - conference: "First"
    date: "2025-04-01"
    presented: true
  - conference: "Second"
    date: "2026-04"
    presented: true
  - conference: "Third"
    date: "2026-08"
    presented: true
  - conference: "Hidden"
    date: "2027"
    presented: false`))
  for(const [i,name] of ['1.jpg','2.png','3.webp','10.avif','11.jpeg'].entries()){
    const width=i%2?600:1280,height=i%2?900:720
    const image=await sharp({create:{width,height,channels:3,background:['#888','#333','#aaa','#555','#777'][i]}})
      .toFormat(name.split('.')[1].replace(/^jpg$/,'jpeg')).toBuffer()
    write(gallery+name,image)
    if(!i) write('public/images/portrait/portrait.jpg',image)
  }
  write('content/photography/metadata.yaml','"2.png":\n  alt: "Second test"\n  title: "Caption"')
}
