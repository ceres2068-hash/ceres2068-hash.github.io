import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { sandbox,populate } from './fixtures.mjs'

// Build test content in its own folder. Nothing here is uploaded.
const tmp=sandbox()
let browser
try {
  await populate(tmp.write)
  tmp.prepare()
  const astro=path.resolve('node_modules/astro/bin/astro.mjs')
  try {
    tmp.run(astro,['build'])
    tmp.run('scripts/check.mjs')
  } catch(e) { console.error(e.stdout,e.stderr); throw e }
  browser=await chromium.launch({channel:'chrome',headless:true})
  for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,640]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<720})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      const file=path.resolve(tmp.dir,'dist',decodeURIComponent(url.pathname.slice(6))+(url.pathname.endsWith('/')?'index.html':''))
      if(url.origin!=='https://example.invalid'||!url.pathname.startsWith('/test/') ||
          !file.startsWith(tmp.dir+'/dist/')||!fs.existsSync(file)){
        errors.push(url.href)
        return route.abort()
      }
      return route.fulfill({path:file})
    })
    page.setDefaultTimeout(5000)
    const check=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' overflow')
    await page.goto('https://example.invalid/test/')
    await check()
    assert.match(await page.locator('main').innerText(),/中文测试/)
    async function checkProse(selector) {
      const paragraphs=page.locator(selector)
      assert.ok(await paragraphs.count()>0,selector)
      assert.ok(await paragraphs.evaluateAll(nodes=>nodes.every(node=>{
        const style=getComputedStyle(node)
        return style.textAlign==='justify' && style.textAlignLast==='start'
      })),selector)
    }
    await checkProse('.about .prose p')
    async function checkPortrait(ratio,viewport=width) {
      // Let ResizeObserver respond to changes in the biography.
      if(ratio<1) await page.waitForFunction(ratio => {
        const bio=document.querySelector('.about .prose')
        const photo=document.querySelector('.portrait')
        const width=bio.getBoundingClientRect().height/2*ratio
        return Math.abs(parseFloat(photo.style.width)-width)<1
      },ratio)
      const bio=await page.locator('.about .prose').boundingBox()
      const frame=await page.locator('.portrait-frame').boundingBox()
      const photo=await page.locator('.portrait').boundingBox()
      const expectedWidth=ratio>=1 ? frame.width : Math.min(frame.width,bio.height/2*ratio)
      if(viewport>=1024 && ratio>=1) {
        const first=await page.locator('nav a').first().boundingBox()
        const last=await page.locator('nav a').last().boundingBox()
        const name=await page.locator('.name').boundingBox()
        assert.ok(Math.abs(photo.width-(last.x+last.width-first.x))<1)
        assert.ok(Math.abs(photo.x-name.x)<1 && Math.abs(bio.x+bio.width-last.x-last.width)<1)
        assert.ok(bio.x-photo.x-photo.width>=47)
        if(viewport===1440) assert.ok(photo.x<=141 && photo.width>340 && bio.width>620)
      }
      assert.ok(Math.abs(photo.width-expectedWidth)<1 && Math.abs(photo.height-expectedWidth/ratio)<1)
      if(viewport>720) assert.ok(Math.abs(bio.y-photo.y)<1 && bio.x>=photo.x+photo.width)
      else assert.ok(bio.y>=photo.y+photo.height+31)
    }
    await checkPortrait(16/9)
    await page.locator('.about .prose').evaluate(el=>el.append('Longer biography. '.repeat(50)))
    await checkPortrait(16/9)
    if(width===1440){
      for(const viewport of [1024,1280,1440]){
        await page.setViewportSize({width:viewport,height})
        await page.waitForFunction(()=>Math.abs(document.querySelector('.portrait').getBoundingClientRect().width-
          document.querySelector('nav').getBoundingClientRect().width)<1)
        await checkPortrait(16/9,viewport)
        await check()
      }
    }
    // Swap in the vertical test image, never a published photograph.
    await page.locator('.portrait').evaluate(async img=>{
      img.removeAttribute('srcset')
      img.width=600
      img.height=900
      img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"/>')
      await img.decode()
    })
    await page.locator('.about .prose').evaluate(el=>el.append('Another paragraph. '.repeat(20)))
    await checkPortrait(2/3)
    await check()
    if(width===1440){
      await page.setViewportSize({width:390,height})
      await checkPortrait(2/3,390)
      await page.setViewportSize({width,height})
      await checkPortrait(2/3)
    }
    await page.locator('nav a').nth(1).click()
    await page.locator('summary').click()
    assert.ok(await page.locator('details .prose').isVisible())
    await checkProse('section > .prose p')
    await checkProse('article > p.prose')
    await checkProse('article > p.note')
    await checkProse('details[open] .prose p')
    await check()
    await page.locator('summary').click()
    assert.ok(!await page.locator('details .prose').isVisible())
    await page.locator('nav a').nth(2).click()
    assert.match(await page.locator('main').innerText(),/测试译文/)
    await page.locator('summary').click()
    await checkProse('details[open] .prose p')
    await check()
    await page.locator('nav a').nth(3).click()
    await page.waitForLoadState('load')
    await check()
    const links=page.locator('figure a')
    assert.equal(await links.count(),5)
    const boxes=await page.locator('figure').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()))
    for(let i=1;i<boxes.length;i++) assert.ok(boxes[i].y>=boxes[i-1].y-0.1)
    if(width>720) assert.ok(Math.abs(boxes[1].x-boxes[0].right-32)<1)
    else assert.ok(Math.abs(boxes[1].y-boxes[0].bottom-32)<1)
    await links.nth(2).focus()
    const scroll=await page.evaluate(()=>scrollY)
    await page.keyboard.press('Enter')
    await page.locator('dialog[open]').waitFor()
    await page.keyboard.press('ArrowLeft')
    assert.equal(await page.locator('.stage img').getAttribute('alt'),'Second test')
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.locator('#counter').innerText(),'3 / 5')
    await page.locator('#next').click()
    await page.locator('#previous').click()
    if(width<720){
      const cdp=await page.context().newCDPSession(page)
      for(const [type,x] of [['touchStart',245],['touchMove',140],['touchEnd',0]])
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:300}]:[]})
      await page.waitForFunction(()=>document.querySelector('#counter').innerText==='4 / 5')
    }
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>!document.querySelector('dialog').open && !document.querySelector('.stage img'))
    assert.equal(await page.evaluate(()=>scrollY),scroll)
    assert.ok(await links.nth(2).evaluate(el=>el===document.activeElement))
    await links.first().click()
    await page.locator('#close-viewer').click()
    await page.locator('.name').click()
    assert.equal(page.url(),'https://example.invalid/test/')
    assert.deepEqual(errors,[])
    await page.close()
    console.log('Browser OK at width',width)
  }
} finally {
  await browser?.close()
  tmp.clean()
}
