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
    const bio=await page.locator('.about .prose').boundingBox()
    const portrait=await page.locator('.portrait').boundingBox()
    if(width>720){
      assert.ok(Math.abs(bio.y-portrait.y)<1 && Math.abs(bio.height-portrait.height)<1)
    } else {
      assert.ok(portrait.width<=164 && portrait.y>=bio.y+bio.height)
    }
    await page.locator('nav a').nth(1).click()
    await page.locator('summary').click()
    assert.ok(await page.locator('details .prose').isVisible())
    await check()
    await page.locator('summary').click()
    assert.ok(!await page.locator('details .prose').isVisible())
    await page.locator('nav a').nth(2).click()
    assert.match(await page.locator('main').innerText(),/测试译文/)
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
