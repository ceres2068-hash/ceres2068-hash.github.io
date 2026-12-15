// Private Codespaces preview. The checked-out working files are never changed.
import http from 'node:http'
import path from 'node:path'
import os from 'node:os'
import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'

const run=promisify(execFile)
const port=4321
const work=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'website-preview-'))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css',
  '.pdf':'application/pdf','.webp':'image/webp','.svg':'image/svg+xml','.txt':'text/plain','.xml':'application/xml'}
const env={...process.env,ASTRO_TELEMETRY_DISABLED:'1',SITE_URL:'',GIT_TERMINAL_PROMPT:'0'}
const git=async args=>(await run('git',args,{env,timeout:45000})).stdout.trim()
let current='',pending,lastError='',lock=''
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

async function update(){
  // Fetch the saved web version into a separate ref, without pulling over local edits.
  await git(['fetch','--quiet','--no-tags','--no-write-fetch-head','origin',
    '+refs/heads/main:refs/preview/website'])
  const sha=await git(['rev-parse','refs/preview/website'])
  if(sha===current) return
  const nextLock=await git(['rev-parse',sha+':package-lock.json'])
  current=''
  for(const item of fs.readdirSync(work)){
    if(item!=='node_modules') fs.rmSync(path.join(work,item),{force:true,recursive:true})
  }
  // Export only project inputs. Git history and workspace secrets stay outside.
  await run('bash',['-o','pipefail','-c',
    'git archive "$1" astro.config.mjs package.json package-lock.json src scripts public content | tar -x -C "$2"',
    'preview',sha,work],{env,timeout:120000})
  const options={cwd:work,env,timeout:600000,maxBuffer:8*1024*1024}
  if(lock!==nextLock){
    lock=''
    await run('npm',['ci','--no-audit','--no-fund'],options)
    lock=nextLock
  }
  const {stdout}=await run('npm',['run','build'],options)
  console.log(sha,stdout.slice(-600))
  current=sha
}
function sync(){
  if(!pending){
    lastError=''
    pending=update().catch(error=>{
      const log=[error.stdout,error.stderr].filter(Boolean).join('\n') || error.message
      console.error(log)
      lastError=log.split('\n').find(line=>line.includes('Error: content/')||line.includes('Error: public/')) ||
        '预览暂时无法更新。请稍后刷新，或检查 Codespaces 的网络连接和构建日志。'
    }).finally(()=>{pending=null})
  }
  return pending
}

const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('X-Robots-Tag','noindex, nofollow')
  res.setHeader('X-Content-Type-Options','nosniff')
  const send=(status,text,type='text/plain; charset=utf-8')=>{
    res.writeHead(status,{'Content-Type':type})
    res.end(text)
  }
  try{
    if(!['GET','HEAD'].includes(req.method)) return send(405,'Method not allowed')
    if(!req.url.startsWith('/') || req.url.startsWith('//')) return send(404,'Not found')
    const url=new URL(req.url,'http://localhost')
    const route=decodeURIComponent(url.pathname)
    if(route==='/_preview/health') return send(200,'Website preview')
    const isPage=route.endsWith('/')||route.endsWith('.html')
    if(isPage){
      if(!/^\/(?:research\/|photography\/|publications\/)?(?:index\.html)?$/.test(route)) return send(404,'Not found')
      // Auto-refresh only during a build. Each ordinary reload checks GitHub.
      const job=pending || (url.searchParams.has('_building') && (current||lastError) ? null : sync())
      if(job) await Promise.race([job,new Promise(resolve=>setTimeout(resolve,1800))])
      if(pending){
        const dest=escape(encodeURI(route).replaceAll('"','%22'))
        return send(200,`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="3;url=${dest}?_building"><title>Website preview</title><main style="font:16px/1.8 Helvetica,Arial,sans-serif;margin:12vh 8vw">正在生成私有预览，完成后会自动显示。</main></html>`,'text/html; charset=utf-8')
      }
      if(lastError) return send(503,'本次预览未更新。请修正后重新打开页面。\n'+lastError)

    }
    if(!current) return send(503,'Preview not ready')
    const root=path.join(work,'dist')
    const file=path.resolve(root,'.'+route+(route.endsWith('/')?'index.html':''))
    const mime=types[path.extname(file).toLowerCase()]
    if(!mime || !file.startsWith(root+path.sep) || !fs.existsSync(file) ||
        !fs.realpathSync(file).startsWith(root+path.sep) || !fs.statSync(file).isFile()) return send(404,'Not found')
    res.writeHead(200,{'Content-Type':mime,'X-Preview-Revision':current.slice(0,12)})
    if(isPage && url.searchParams.has('_building')){
      const clean='<script>history.replaceState(null,"",location.pathname+location.hash)</script>'
      return res.end(fs.readFileSync(file,'utf8').replace('</body>',clean+'</body>'))
    }
    fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
  } catch { if(!res.headersSent) send(400,'Invalid request'); else res.destroy() }
})
server.listen(port,'127.0.0.1',()=>{
  console.log('Website preview: http://localhost:'+port+'/')
  sync()
})
process.on('exit',()=>fs.rmSync(work,{recursive:true,force:true}))
for(const signal of ['SIGTERM','SIGINT']) process.on(signal,()=>process.exit(0))
