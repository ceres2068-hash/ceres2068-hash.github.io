import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { sandbox,populate,paper,publication,talk,gallery,md } from './fixtures.mjs'
import YAML from 'yaml'

test('Empty content, editing, sorting, file removal and cache keys',async t=>{
  const {dir,write,prepare,clean}=sandbox()
  t.after(clean)
  const empty=prepare()
  assert.equal(empty.cv,'')
  assert.ok(!empty.portrait && !empty.photos.length && !empty.working.length && !empty.years.length)
  await populate(write)
  const a=prepare()
  assert.match(a.about,/<strong>Local test<\/strong> · 中文测试/)
  assert.match(a.about,/href="\/test\/research\/"/)
  assert.ok(a.portrait)
  assert.equal(a.working[0].handout,'')
  assert.ok(a.working[0].onRequest)
  assert.ok(a.working[0].abstract.includes('<strong>abstract</strong>'))
  assert.equal(a.progress[0].title,'Title only')
  assert.equal(a.publications[0].items[0].title,'测试译文')
  assert.deepEqual(a.years.map(y=>y.year),['2026','2025'])
  assert.deepEqual(a.years[0].events.map(e=>[e.conference,e.showTitle]),[['Third',true],['Second',false]])
  assert.equal(a.photos.length,5)
  assert.equal(a.photos[1].alt,'Second test')
  assert.equal(a.photos[2].width,1280)
  assert.equal(a.photos[3].width,600)
  assert.match(a.photos[0].srcset,/480w.*800w.*1200w/)
  const file=dir+'/'+gallery
  fs.renameSync(file+'1.jpg',file+'12.jpg')
  fs.unlinkSync(file+'3.webp')
  for(const f of [paper,publication,talk,'public/images/portrait/portrait.jpg']) fs.unlinkSync(dir+'/'+f)
  const b=prepare()
  assert.equal(b.photos.length,4)
  assert.equal(b.photos.at(-1).src,a.photos[0].src)
  assert.ok(!b.portrait&&!b.working.length&&!b.publications.length&&!b.years.length)
  fs.copyFileSync(file+'11.jpeg',file+'12.jpg')
  const c=prepare()
  assert.notEqual(c.photos.at(-1).src,a.photos[0].src)
  assert.equal(fs.readFileSync(file+'11.jpeg').compare(fs.readFileSync(file+'12.jpg')),0)
})
test('Stable PDF addresses and unused file exclusion',t=>{
  const {dir,write,prepare,clean}=sandbox()
  t.after(clean)
  write(paper,md('title: "Test"\nmanuscript: "draft.pdf"'))
  write('public/documents/slides/private.pdf','unused')
  for(const version of ['v1','v2']){
    write('public/documents/cv.pdf',version)
    write('public/documents/manuscripts/draft.pdf',version)
    const a=prepare()
    assert.equal(a.working[0].manuscript,'/test/documents/manuscripts/draft.pdf')
    assert.equal(a.cv,'/test/documents/cv.pdf')
    assert.equal(fs.readFileSync(dir+'/.generated/public/documents/manuscripts/draft.pdf','utf8'),version)
    assert.equal(fs.existsSync(dir+'/.generated/public/documents/slides/private.pdf'),false)
  }
})
test('Field-level diagnostics and templates',t=>{
  const {write,prepare,clean}=sandbox()
  t.after(clean)
  for(const [line,key] of [['date: "2025-02-29"','date'],['manuscript: "../private.pdf"','manuscript'],['externalUrl: "wrong"','externalUrl'],['title: "duplicate"','YAML']]){
    write(paper,md('title: "Test"\n'+line))
    assert.throws(prepare,e=>e.stderr.includes(paper+' ['+key+']'))
  }
  write(paper,md('title: "Test"'))
  for(const file of fs.readdirSync('templates').filter(n=>n.endsWith('.md'))){
    const target=file.startsWith('presentation')?talk:file==='working-paper.md'?paper:file==='work-in-progress.md'?'content/research/works-in-progress/test.md':publication
    const text=fs.readFileSync('templates/'+file,'utf8').replace('title: ""','title: "Test"')
    write(target,text)
    prepare()
  }
  const flow=YAML.parse(fs.readFileSync('.github/workflows/deploy.yml','utf8'))
  assert.equal(flow.jobs.deploy.needs,'build')
  for (const job of [flow.jobs.build,flow.jobs.deploy]) {
    assert.ok(job.if.includes('github.event.repository.private == false'))
  }
  assert.deepEqual(flow.on.push.branches,['main'])
  assert.ok('workflow_dispatch' in flow.on)
})
