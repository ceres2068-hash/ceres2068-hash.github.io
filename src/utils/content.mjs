import fs from 'node:fs'
import path from 'node:path'
import YAML from 'yaml'
import { Marked } from 'marked'
import { base } from './paths.mjs'

export const categories = ['Journal Articles','Book Chapters','Books','Translations','Reviews','Other Publications']
export const compare = (a,b) => a.localeCompare(b,'en',{ numeric:true }) || (a < b ? -1 : a > b ? 1 : 0)
export function fail(file, field, message) {
  throw Error(`${file} [${field}] ${message}`)
}
export const read = file => fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
const object = x => x && typeof x === 'object' && !Array.isArray(x)
function fields(file, data, allowed) {
  if (!object(data)) fail(file,'YAML','应为字段名和值，每项单独一行')
  for (const k of Object.keys(data)) {
    if (!allowed.split(' ').includes(k)) fail(file,k,'未知字段，请核对模板')
    if (data[k] == null) delete data[k]
    else if (typeof data[k] === 'string') data[k] = data[k].trim()
    else if (['coauthors','authors','translators','events','presented','onRequest'].includes(k)) continue
    else if (typeof data[k] === 'number' && ['year','volume','issue','order','pages','date'].includes(k)) data[k] = String(data[k])
    else fail(file,k,'请使用双引号包围文本')
  }
  return data
}
function parse(file, text) {
  try { return YAML.parse(text,{ maxAliasCount: 0 }) ?? {} }
  catch(e) { fail(file,'YAML',e.message) }
}
function required(file,data,keys) {
  for (const key of keys.split(' ')) if (!data[key]) fail(file,key,'请填写此项')
}
function url(file,data,key) {
  if (!data[key]) return
  if (!URL.canParse(data[key]) || !/^https?:\/\//i.test(data[key]) || /\s/.test(data[key]))
    fail(file,key,'请填写以 https:// 开头的完整网址')
}
export function config() {
  const f='content/site.yaml'
  const data=fields(f,parse(f,read(f)),'name email philpeople orcid description researchDescription publicationsDescription photographyDescription')
  required(f,data,'name')
  if(data.email && !/^[^\s@?<>]+@[^\s@?<>]+\.[^\s@?<>]+$/.test(data.email)) fail(f,'email','邮箱格式有误')
  for(const key of ['orcid','philpeople']) url(f,data,key)
  return data
}
export function metadata() {
  const f='content/photography/metadata.yaml'
  if(!fs.existsSync(f)) return {}
  const photos=parse(f,read(f))
  if (!object(photos)) fail(f,'metadata','请按文件名分组')
  for (const [key,value] of Object.entries(photos))
    photos[key]=fields(f+' / '+key,value ?? {},'title location year description alt')
  return photos
}
function markdown(file, text) {
  const md = new Marked({renderer:{
    html() { return '' },
    image({text}) { return text.replaceAll('<','&lt;') },
    link(token) {
      const h=token.href
      if(/^\/(?!\/)/.test(h)) token.href=base+h.slice(1)
      else if (!/^(https?:\/\/|mailto:|#)/i.test(h)) fail(file,'Markdown link',h+' 请用完整网址或 / 开头的路径')
      if(token.href.startsWith(base+'documents/')) {
        const name='public/'+decodeURIComponent(token.href.slice(base.length).split(/[?#]/)[0])
        if (!fs.existsSync(name)) fail(file,'Markdown link','文件不存在 '+name)
      }
      return false
    }
  }})
  return md.parse(text.trim()).trim()
}
export function prose(file) {
  return fs.existsSync(file) ? markdown(file,read(file)) : ''
}
export function pdf(file,key,value,folder) {
  if(!value) return ''
  if (/[\/\\]/.test(value) || !/\.pdf$/i.test(value) || value.startsWith('.')) fail(file,key,'只填写 PDF 文件名')
  const dir='documents/'+(folder ? folder+'/' : '')
  if (!fs.existsSync('public/'+dir) || !fs.readdirSync('public/'+dir,{withFileTypes:true}).some(f=>f.isFile() && f.name===value)) {
    if(file) console.warn(`${file} [${key}] 找不到 public/${dir}${value}，已隐藏链接`)
    return ''
  }
  return base+dir+encodeURIComponent(value)
}
function date(file,d,key='date') {
  if(!d) return ''
  const iso=d.length===4 ? d+'-01-01' : d.length===7 ? d+'-01' : d
  const t=new Date(iso+'T00:00:00Z')
  if(!/^\d{4}(-\d\d(-\d\d)?)?$/.test(d) || !Number.isFinite(+t) || t.toISOString().slice(0,10)!==iso)
    fail(file,key,'日期无效，请用 YYYY、YYYY-MM 或 YYYY-MM-DD')
  return d
}
function names(file,data,key) {
  let a=data[key] || []
  if(typeof a==='string') a=[a]
  if(!Array.isArray(a)||a.some(n=>typeof n!=='string')) fail(file,key,'请用 ["Name One", "Name Two"]')
  data[key]=a.map(n=>n.trim()).filter(Boolean).join(', ')
}
function bool(file,data,key) {
  if(data[key]==='') delete data[key]
  if(data[key]!==undefined && typeof data[key]!=='boolean') fail(file,key,'使用 true 或 false，不加引号')
}
const eventKeys='conference host location date type handout slides website presented'
function event(file,e) {
  fields(file,e,eventKeys)
  bool(file,e,'presented')
  if(!e.presented) return null
  required(file,e,'conference date')
  date(file,e.date)
  url(file,e,'website')
  e.handout=pdf(file,'handout',e.handout,'handouts')
  e.slides=pdf(file,'slides',e.slides,'slides')
  return e
}
function record(file,kind) {
  const match=read(file).match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/)
  if(!match) fail(file,'frontmatter','文件开头和字段结尾各需要一行 ---')
  const data=parse(file,match[1])
  const pub=kind==='publications', talk=kind==='research/presentations'
  fields(file,data,'title '+(pub ?
    'category authors year date journal publisher volume issue pages status doi externalUrl pdf note originalAuthor translators originalTitle' :
    talk ? eventKeys+' events' : 'coauthors date status manuscript handout externalUrl note order description onRequest'))
  required(file,data,'title')
  if(talk) {
    const {title,events,...single}=data
    if(events != null && Object.keys(single).length) fail(file,'events','多场报告请把每场信息都放进 events')
    if(events != null && !Array.isArray(events)) fail(file,'events','请按模板填写多场报告列表')
    const list=events ? events.map((item,i)=>event(file+' events['+(i+1)+']',item)) : [event(file,single)]
    return list.filter(Boolean).map(e=>({...e,title,group:file}))
  }
  data.abstract=markdown(file,match[2])
  url(file,data,'externalUrl')
  date(file,data.date)
  if(pub) {
    required(file,data,'category status')
    if(!categories.includes(data.category)) fail(file,'category','可选 '+categories.join(', '))
    if(!['Published','Forthcoming','Accepted'].includes(data.status)) fail(file,'status','仅支持 Published、Forthcoming、Accepted')
    if(data.year && !/^\d{4}$/.test(data.year)) fail(file,'year','请填写四位年份')
    if(data.date && data.year && !data.date.startsWith(data.year)) fail(file,'date','年份与 year 不一致')
    data.year ||= data.date?.slice(0,4)
    data.sortDate=data.date || data.year || (data.status==='Published'?'':'9999')
    names(file,data,'authors')
    names(file,data,'translators')
    data.pdf=pdf(file,'pdf',data.pdf,'publications')
    if(data.doi) {
      data.doi=data.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i,'')
      if(!/^10\.\d{4,9}\/\S+$/.test(data.doi)) fail(file,'doi','DOI 格式无效')
    }
  } else {
    names(file,data,'coauthors')
    bool(file,data,'onRequest')
    data.order=data.order ? Number(data.order) : Number.MAX_SAFE_INTEGER
    if(!Number.isFinite(data.order)) fail(file,'order','需要数字')
    data.manuscript=pdf(file,'manuscript',data.manuscript,'manuscripts')
    data.handout=pdf(file,'handout',data.handout,'handouts')
  }
  return data
}
export function entries(kind) {
  const dir=path.join('content',kind)
  if(!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter(n=>/^[^.].*\.md$/i.test(n)).sort(compare)
    .flatMap(name=>record(path.join(dir,name),kind))
}
export function academic() {
  const papers=k=>entries('research/'+k).sort((a,b)=>a.order-b.order)
  const talks=entries('research/presentations').sort((a,b)=>b.date.localeCompare(a.date))
  const years=[...new Set(talks.map(t=>t.date.slice(0,4)))].map(year=>{
    const events=talks.filter(t=>t.date.startsWith(year))
    return {year,events:events.map((e,i)=>({...e,showTitle:e.group!==events[i-1]?.group}))}
  })
  const pubs=entries('publications').sort((a,b)=>b.sortDate.localeCompare(a.sortDate))
  return { about:prose('content/about.md'), interests:prose('content/research/interests.md'),
    working:papers('working-papers'), progress:papers('works-in-progress'), years,
    publications:categories.map(category=>({category,items:pubs.filter(p=>p.category===category)})).filter(c=>c.items.length),
    cv:pdf('','cv','cv.pdf','') }
}
